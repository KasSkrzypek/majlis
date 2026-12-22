import type { DateRange, RangeKey } from './types';

// All dates are plain local Berlin dates as 'YYYY-MM-DD' strings. They sort and
// compare correctly as strings, which keeps time zones out of the filter logic.

const DAY_MS = 86_400_000;

function toUtc(date: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today's date in Berlin, whatever time zone the visitor's device is in. */
export function berlinToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date: string, days: number): string {
  return fromUtc(new Date(toUtc(date).getTime() + days * DAY_MS));
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS);
}

/** 0 = Monday … 6 = Sunday. */
export function weekdayIndex(date: string): number {
  return (toUtc(date).getUTCDay() + 6) % 7;
}

function endOfMonth(date: string): string {
  const d = toUtc(date);
  return fromUtc(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
}

/** Weeks run Monday to Sunday. "This week" and "This month" start today, not earlier. */
export function rangeFor(key: RangeKey, today: string): DateRange {
  const sunday = addDays(today, 6 - weekdayIndex(today));
  switch (key) {
    case 'week':
      return { start: today, end: sunday };
    case 'month':
      return { start: today, end: endOfMonth(today) };
    case 'next-month': {
      const first = addDays(endOfMonth(today), 1);
      return { start: first, end: endOfMonth(first) };
    }
  }
}

export function formatDay(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(toUtc(date));
}

export function formatShort(date: string, withYear = false): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(toUtc(date));
}

/** Compact day heading, e.g. "Tue 22 Dec". */
export function formatDayShort(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
    .format(toUtc(date))
    .replace(',', '');
}
