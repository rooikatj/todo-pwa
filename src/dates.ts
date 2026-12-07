// Local-date helpers. Never use toISOString() or new Date('YYYY-MM-DD') for
// calendar dates: both go through UTC and can shift the day near midnight.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function todayStr(now: Date = new Date()): string {
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}

export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// '2026-12-09' -> '9 Dec'
export function formatShort(s: string): string {
  const d = parseDateStr(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

// '2026-12-07' -> 'Mon 7 Dec'
export function formatDay(s: string): string {
  const d = parseDateStr(s);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
