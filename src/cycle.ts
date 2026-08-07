import type { AppData, CyclePhase, Item } from './types';

export interface CycleAnchor {
  phase: CyclePhase;
  anchor: Date; // local midnight of the Monday (weekday) or Saturday (weekend)
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

// Local-only formatting: toISOString() converts through UTC first and can
// shift the calendar date near midnight depending on the device's UTC
// offset. This app has no server, so the device's local date is the only
// reference that matters.
function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function cycleKey(c: CycleAnchor): string {
  return `${c.phase}:${formatLocalDate(c.anchor)}`;
}

// Inverse of cycleKey. Also local-only: new Date(y, m-1, d), never
// new Date(dateStr) — passing a "YYYY-MM-DD" string to the Date
// constructor parses as UTC midnight in most engines, the same
// local/UTC bug as toISOString() above.
export function parseCycleKey(key: string): CycleAnchor {
  const [phase, dateStr] = key.split(':');
  const [y, m, d] = dateStr.split('-').map(Number);
  return { phase: phase as CyclePhase, anchor: new Date(y, m - 1, d) };
}

export function getCurrentCycle(now: Date): CycleAnchor {
  const day = now.getDay(); // 0=Sun..6=Sat, local time
  if (day === 0) return { phase: 'weekend', anchor: addDays(now, -1) }; // Sun -> Sat
  if (day === 6) return { phase: 'weekend', anchor: now }; // Sat
  return { phase: 'weekday', anchor: addDays(now, -(day - 1)) }; // Mon..Fri -> Mon
}

export function nextCycle(c: CycleAnchor): CycleAnchor {
  return c.phase === 'weekday'
    ? { phase: 'weekend', anchor: addDays(c.anchor, 5) } // Mon -> Sat
    : { phase: 'weekday', anchor: addDays(c.anchor, 2) }; // Sat -> Mon
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// "3 to 7 Aug" for a same-month range, "29 Aug to 2 Sep" across a month
// boundary. `lastDay` lets a cycle's displayed end date be extended (e.g. a
// weekend stretched by a trailing public holiday) without changing the
// underlying anchor/transition math.
export function formatCycleRange(c: CycleAnchor, lastDay?: Date): string {
  const start = c.anchor;
  const end = lastDay ?? (c.phase === 'weekday' ? addDays(start, 4) : addDays(start, 1));
  const startMonth = MONTHS[start.getMonth()];
  const endMonth = MONTHS[end.getMonth()];
  return startMonth === endMonth
    ? `${start.getDate()} to ${end.getDate()} ${endMonth}`
    : `${start.getDate()} ${startMonth} to ${end.getDate()} ${endMonth}`;
}

const STANDARD_WEEKEND_ITEMS = ['Plan for the week', 'Test and maintain pool'];

// Skips any standard item whose text is already present among items carrying
// forward incomplete — otherwise an item left unchecked across cycles would
// get a duplicate fresh copy seeded alongside the one that already carried
// over. A standard item only reappears fresh once its previous copy is
// actually gone (completed, or removed by the user).
function seedWeekend(existingTexts: Set<string>): Item[] {
  return STANDARD_WEEKEND_ITEMS.filter((text) => !existingTexts.has(text)).map((text) => ({
    id: crypto.randomUUID(),
    text,
    note: '',
    done: false,
  }));
}

function applyTransition(data: AppData, enteringPhase: CyclePhase): AppData {
  if (enteringPhase === 'weekend') {
    const carriedWork = data.weekday.work.filter((i) => !i.done);
    const carriedMe = data.weekday.me.filter((i) => !i.done);
    const carriedHome = data.weekday.home.filter((i) => !i.done);
    const carriedHomeTexts = new Set(carriedHome.map((i) => i.text));
    return {
      ...data,
      weekday: { work: [], me: [], home: [] },
      weekend: {
        work: carriedWork,
        me: carriedMe,
        home: [...carriedHome, ...seedWeekend(carriedHomeTexts)],
      },
    };
  }
  const carriedWork = data.weekend.work.filter((i) => !i.done);
  const carriedMe = data.weekend.me.filter((i) => !i.done);
  const carriedHome = data.weekend.home.filter((i) => !i.done);
  return {
    ...data,
    weekend: { work: [], me: [], home: [] },
    weekday: { work: carriedWork, me: carriedMe, home: carriedHome },
  };
}

const SAFETY_CAP = 1000; // ~10 years of transitions; defense in depth only

export function migrate(data: AppData, now: Date): AppData {
  const current = getCurrentCycle(now);
  const currentKey = cycleKey(current);

  if (data.cycle.lastProcessedKey === null) {
    // First run ever: nothing to carry over. If we're starting mid-weekend,
    // seed the Home sub-section as if we just entered that cycle.
    return {
      ...data,
      weekend:
        current.phase === 'weekend'
          ? { ...data.weekend, home: seedWeekend(new Set()) }
          : data.weekend,
      cycle: { lastProcessedKey: currentKey },
    };
  }

  if (data.cycle.lastProcessedKey === currentKey) {
    return data; // already up to date
  }

  let cursor = parseCycleKey(data.cycle.lastProcessedKey);

  // Backward-moved device clock: snap forward instead of looping, since
  // stepping only ever moves forward and would never terminate otherwise.
  if (cursor.anchor.getTime() > current.anchor.getTime()) {
    return { ...data, cycle: { lastProcessedKey: currentKey } };
  }

  let working = data;
  let iterations = 0;

  while (cycleKey(cursor) !== currentKey && iterations < SAFETY_CAP) {
    const next = nextCycle(cursor);
    working = applyTransition(working, next.phase);
    cursor = next;
    iterations++;
  }

  return { ...working, cycle: { lastProcessedKey: currentKey } };
}
