import { describe, expect, it } from 'vitest';
import { addDays, berlinToday, rangeFor, weekdayIndex } from '../src/lib/dates';
import { EMPTY_FILTERS, buildListing, matchesFilters } from '../src/lib/filter';
import type { EventView } from '../src/lib/types';

function event(overrides: Partial<EventView>): EventView {
  return {
    id: 'e',
    title: 'Event',
    description: '',
    startDate: '2026-12-22',
    endDate: overrides.startDate ?? '2026-12-22',
    venueName: 'Venue',
    organisers: ['Org'],
    category: 'Film',
    languages: [],
    culturalAssociations: [],
    price: { type: 'unknown' },
    url: 'https://example.org',
    cancelled: false,
    verified: true,
    lastChecked: '2026-12-22',
    ...overrides,
  };
}

describe('dates', () => {
  it('uses the Berlin date, not UTC', () => {
    // 23:30 UTC on 21 Dec is already 00:30 on 22 Dec in Berlin.
    expect(berlinToday(new Date('2026-12-21T23:30:00Z'))).toBe('2026-12-22');
  });

  it('knows 22 Dec 2026 is a Tuesday', () => {
    expect(weekdayIndex('2026-12-22')).toBe(1);
  });

  it('builds ranges from a Tuesday', () => {
    const today = '2026-12-22';
    expect(rangeFor('week', today)).toEqual({ start: today, end: '2026-12-27' });
    expect(rangeFor('month', today)).toEqual({ start: today, end: '2026-12-31' });
    expect(rangeFor('next-month', today)).toEqual({ start: '2027-01-01', end: '2027-01-31' });
  });

  it('treats Sunday as the last day of this week', () => {
    expect(rangeFor('week', '2026-12-27')).toEqual({ start: '2026-12-27', end: '2026-12-27' });
  });

  it('handles a short next month', () => {
    expect(rangeFor('next-month', '2027-01-31')).toEqual({ start: '2027-02-01', end: '2027-02-28' });
  });

  it('crosses the year boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('listing', () => {
  const week = rangeFor('week', '2026-12-22');

  it('groups one-off events by day and leaves out other weeks', () => {
    const listing = buildListing(
      [
        event({ id: 'a', startDate: '2026-12-23', startTime: '20:00' }),
        event({ id: 'b', startDate: '2026-12-23', startTime: '18:00' }),
        event({ id: 'c', startDate: '2026-12-29' }),
      ],
      week,
      EMPTY_FILTERS,
    );
    expect(listing.days).toHaveLength(1);
    expect(listing.days[0].events.map((e) => e.id)).toEqual(['b', 'a']);
    expect(listing.total).toBe(2);
  });

  it('keeps long exhibitions out of the day list', () => {
    const listing = buildListing(
      [event({ id: 'x', startDate: '2026-11-01', endDate: '2027-02-14', category: 'Exhibition' })],
      week,
      EMPTY_FILTERS,
    );
    expect(listing.days).toHaveLength(0);
    expect(listing.running.map((e) => e.id)).toEqual(['x']);
  });

  it('shows a short festival already under way on the first day of the range', () => {
    const listing = buildListing(
      [event({ id: 'f', startDate: '2026-12-20', endDate: '2026-12-23' })],
      week,
      EMPTY_FILTERS,
    );
    expect(listing.days[0].date).toBe('2026-12-22');
  });

  it('combines filters with AND, and values within a filter with OR', () => {
    const persianFree = event({
      languages: ['Persian'],
      culturalAssociations: ['Persian/Iranian'],
      price: { type: 'free' },
    });
    expect(
      matchesFilters(persianFree, { ...EMPTY_FILTERS, languages: ['Arabic', 'Persian'] }),
    ).toBe(true);
    expect(
      matchesFilters(persianFree, { ...EMPTY_FILTERS, languages: ['Persian'], prices: ['paid'] }),
    ).toBe(false);
  });

  it('hides events with no stated price when a price filter is on', () => {
    expect(matchesFilters(event({}), { ...EMPTY_FILTERS, prices: ['free', 'donation', 'paid'] })).toBe(
      false,
    );
  });
});
