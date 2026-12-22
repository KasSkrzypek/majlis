import { daysBetween } from './dates';
import type { DateRange, EventView, Filters } from './types';

/** Events longer than this are listed once under "Running now", not on every day. */
export const LONG_RUNNING_DAYS = 7;

export const EMPTY_FILTERS: Filters = {
  categories: [],
  languages: [],
  associations: [],
  prices: [],
};

export function isLongRunning(event: EventView): boolean {
  return daysBetween(event.startDate, event.endDate) > LONG_RUNNING_DAYS;
}

export function inRange(event: EventView, range: DateRange): boolean {
  return event.startDate <= range.end && event.endDate >= range.start;
}

function matchesAny(selected: string[], values: string[]): boolean {
  return selected.length === 0 || values.some((v) => selected.includes(v));
}

/** Values inside one filter are alternatives (OR); different filters combine (AND). */
export function matchesFilters(event: EventView, filters: Filters): boolean {
  return (
    matchesAny(filters.categories, [event.category]) &&
    matchesAny(filters.languages, event.languages) &&
    matchesAny(filters.associations, event.culturalAssociations) &&
    matchesAny(filters.prices, [event.price.type])
  );
}

export function countActive(filters: Filters): number {
  return (
    filters.categories.length +
    filters.languages.length +
    filters.associations.length +
    filters.prices.length
  );
}

function byStart(a: EventView, b: EventView): number {
  return (
    a.startDate.localeCompare(b.startDate) ||
    (a.startTime ?? '99').localeCompare(b.startTime ?? '99') ||
    a.title.localeCompare(b.title)
  );
}

export interface DayGroup {
  date: string;
  events: EventView[];
}

export interface Listing {
  days: DayGroup[];
  /** Exhibitions and other long runs that overlap the range. */
  running: EventView[];
  total: number;
}

/**
 * Arrange events for a date range. One-off and short events are grouped by day
 * (a short multi-day event already under way appears on the first day of the
 * range). Long runs are kept apart so they do not drown one-night events.
 */
export function buildListing(
  events: EventView[],
  range: DateRange,
  filters: Filters,
): Listing {
  const visible = events.filter(
    (e) => inRange(e, range) && matchesFilters(e, filters),
  );
  const running = visible
    .filter(isLongRunning)
    .sort((a, b) => a.endDate.localeCompare(b.endDate) || byStart(a, b));

  const byDay = new Map<string, EventView[]>();
  for (const event of visible.filter((e) => !isLongRunning(e)).sort(byStart)) {
    const day = event.startDate < range.start ? range.start : event.startDate;
    byDay.set(day, [...(byDay.get(day) ?? []), event]);
  }
  const days = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, list]) => ({ date, events: list }));

  return { days, running, total: visible.length };
}

/** Categories present in the data, for building the category filter. */
export function optionsFrom(events: EventView[]) {
  return {
    categories: [...new Set(events.map((e) => e.category))].sort((a, b) => a.localeCompare(b)),
  };
}
