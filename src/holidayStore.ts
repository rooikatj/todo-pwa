import { isPublicHoliday as algorithmicCheck } from './holidays';

const STORE_KEY = 'todo-pwa:holidays';
const CACHE_DAYS = 30;

export interface StoredHolidays {
  fetchedAt: string; // 'YYYY-MM-DD' local date
  dates: string[];   // 'YYYY-MM-DD' sorted
}

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isFresh(stored: StoredHolidays, now: Date): boolean {
  const fetched = parseDateStr(stored.fetchedAt);
  const diffDays = (now.getTime() - fetched.getTime()) / 86_400_000;
  return diffDays < CACHE_DAYS;
}

export function loadStoredHolidays(): StoredHolidays | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredHolidays;
    if (!Array.isArray(parsed.dates) || typeof parsed.fetchedAt !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveStoredHolidays(data: StoredHolidays): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

// Fetches ZA public holidays from Nager.Date for the current year plus 5 ahead.
// Skips re-fetching if the cached data is less than 30 days old.
// Falls back to the algorithmic list if completely offline with no cache.
// Ad-hoc government-declared holidays (election days, etc.) are included
// because they come from the API, unlike the algorithmic fallback.
export async function refreshHolidaysIfStale(now: Date): Promise<StoredHolidays | null> {
  const existing = loadStoredHolidays();
  if (existing && isFresh(existing, now)) return existing;

  const currentYear = now.getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear + i);
  const dateSet = new Set<string>(existing?.dates ?? []);

  let fetchedAny = false;
  for (const year of years) {
    try {
      const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/ZA`);
      if (!res.ok) continue;
      const data: { date: string }[] = await res.json();
      for (const h of data) dateSet.add(h.date);
      fetchedAny = true;
    } catch {
      // offline or API down — keep whatever this year contributed from existing
    }
  }

  if (!fetchedAny && !existing) return null;
  if (!fetchedAny) return existing;

  const stored: StoredHolidays = {
    fetchedAt: localDateStr(now),
    dates: [...dateSet].sort(),
  };
  saveStoredHolidays(stored);
  return stored;
}

// Returns a fast O(1) set-lookup checker when fetched data is available,
// or falls back to the algorithmic ZA holiday computation.
export function makeHolidayChecker(stored: StoredHolidays | null): (date: Date) => boolean {
  if (!stored) return algorithmicCheck;
  const dateSet = new Set(stored.dates);
  return (date: Date) => dateSet.has(localDateStr(date));
}
