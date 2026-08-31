// Date helpers. To keep day/month grouping stable regardless of the server's
// timezone (Vercel runs in UTC), every stored transaction date is UTC-midnight
// of the chosen day, and all reads use UTC accessors.

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// "YYYY-MM-DD" in UTC
export function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// "YYYY-MM" in UTC
export function monthKey(d: Date): string {
  return d.toISOString().slice(0, 7);
}

export function currentMonthKey(): string {
  return monthKey(new Date());
}

// Parse a "YYYY-MM-DD" form value into a UTC-midnight Date.
export function parseDayToUTC(value: string): Date {
  const [y, m, day] = value.split("-").map((n) => parseInt(n, 10));
  return new Date(Date.UTC(y, (m || 1) - 1, day || 1));
}

// [start, end) covering a whole month, from a "YYYY-MM" key.
export function monthRange(key: string): { start: Date; end: Date } {
  const [y, m] = key.split("-").map((n) => parseInt(n, 10));
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return { start, end };
}

export function addMonths(key: string, delta: number): string {
  const [y, m] = key.split("-").map((n) => parseInt(n, 10));
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return monthKey(d);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map((n) => parseInt(n, 10));
  return `${MONTHS[m - 1]} ${y}`;
}

export function monthShort(key: string): string {
  const [, m] = key.split("-").map((n) => parseInt(n, 10));
  return MONTHS_SHORT[m - 1];
}

export function daysInMonth(key: string): number {
  const [y, m] = key.split("-").map((n) => parseInt(n, 10));
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// Weekday index (0=Sun) of the 1st of the month.
export function firstWeekday(key: string): number {
  const [y, m] = key.split("-").map((n) => parseInt(n, 10));
  return new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
}

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Human day label from a Date, e.g. "Sun, 31 Aug 2026"
export function dayLabel(d: Date): string {
  const wd = WEEKDAYS[d.getUTCDay()];
  return `${wd}, ${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// Last N month keys ending at (and including) the given key, oldest first.
export function recentMonthKeys(endKey: string, n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(addMonths(endKey, -i));
  return out;
}
