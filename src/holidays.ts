// South African public holidays (Public Holidays Act 36 of 1994), computed
// generally per year rather than hardcoded to one date — so any future long
// weekend created by a holiday is picked up automatically.
//
// Known gap: ad-hoc holidays the government declares for a specific year
// (e.g. an election day) aren't predictable from a rule and can't be covered
// here — only the fixed annual set below.

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function sameDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Anonymous Gregorian algorithm for the date of Easter Sunday.
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function baseHolidays(year: number): Date[] {
  const easter = easterSunday(year);
  return [
    new Date(year, 0, 1), // New Year's Day
    new Date(year, 2, 21), // Human Rights Day
    addDays(easter, -2), // Good Friday
    addDays(easter, 1), // Family Day (Easter Monday)
    new Date(year, 3, 27), // Freedom Day
    new Date(year, 4, 1), // Workers' Day
    new Date(year, 5, 16), // Youth Day
    new Date(year, 7, 9), // National Women's Day
    new Date(year, 8, 24), // Heritage Day
    new Date(year, 11, 16), // Day of Reconciliation
    new Date(year, 11, 25), // Christmas Day
    new Date(year, 11, 26), // Day of Goodwill
  ];
}

// Section 2(1): a public holiday that falls on a Sunday is observed the
// following Monday as well.
function withSundayShift(dates: Date[]): Date[] {
  const shifted = dates
    .filter((d) => d.getDay() === 0)
    .map((d) => addDays(d, 1));
  return [...dates, ...shifted];
}

const cache = new Map<number, Date[]>();

function observedHolidays(year: number): Date[] {
  let list = cache.get(year);
  if (!list) {
    list = withSundayShift(baseHolidays(year));
    cache.set(year, list);
  }
  return list;
}

export function isPublicHoliday(date: Date): boolean {
  return observedHolidays(date.getFullYear()).some((h) => sameDate(h, date));
}
