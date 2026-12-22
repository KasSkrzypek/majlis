import { useEffect, useMemo, useState } from 'react';
import { berlinToday, formatDay, rangeFor } from '../lib/dates';
import { EMPTY_FILTERS, buildListing, countActive, optionsFrom } from '../lib/filter';
import type { EventView, Filters, PriceType, RangeKey } from '../lib/types';
import EventCard, { PRICE_LABELS } from './EventCard';

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This week' },
  { key: 'next-week', label: 'Next week' },
  { key: 'month', label: 'This month' },
];
const PRICES: PriceType[] = ['free', 'donation', 'paid'];
const SAVED_KEY = 'majlis:saved';

type View = 'events' | 'saved';
type FilterKey = keyof Filters;

// The time range, filters and view live in the address bar so a view can be shared.
const PARAMS: Record<FilterKey, string> = {
  categories: 'category',
  languages: 'language',
  associations: 'association',
  prices: 'price',
};

function readUrl(): { range: RangeKey; filters: Filters; view: View } {
  const params = new URLSearchParams(window.location.search);
  const list = (name: string) => params.get(name)?.split(',').filter(Boolean) ?? [];
  const range = params.get('when') as RangeKey | null;
  return {
    range: RANGES.some((r) => r.key === range) ? (range as RangeKey) : 'week',
    view: params.get('view') === 'saved' ? 'saved' : 'events',
    filters: {
      categories: list(PARAMS.categories),
      languages: list(PARAMS.languages),
      associations: list(PARAMS.associations),
      prices: list(PARAMS.prices).filter((p): p is PriceType => PRICES.includes(p as PriceType)),
    },
  };
}

function writeUrl(range: RangeKey, filters: Filters, view: View) {
  const params = new URLSearchParams();
  if (view === 'saved') params.set('view', 'saved');
  if (range !== 'week') params.set('when', range);
  for (const key of Object.keys(PARAMS) as FilterKey[]) {
    if (filters[key].length) params.set(PARAMS[key], filters[key].join(','));
  }
  const query = params.toString();
  window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

function readSaved(): string[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface Props {
  events: EventView[];
  /** Filter values offered for language and cultural association. */
  vocab: { languages: string[]; culturalAssociations: string[] };
  /** Berlin date when the site was built; replaced by the real date once the page is live. */
  buildToday: string;
}

export default function EventsApp({ events, vocab, buildToday }: Props) {
  const [today, setToday] = useState(buildToday);
  const [range, setRange] = useState<RangeKey>('week');
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [view, setView] = useState<View>('events');
  const [saved, setSaved] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Browser-only state is read after the first render so it matches the built HTML.
  useEffect(() => {
    const url = readUrl();
    setToday(berlinToday());
    setRange(url.range);
    setFilters(url.filters);
    setView(url.view);
    setSaved(readSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeUrl(range, filters, view);
  }, [ready, range, filters, view]);

  function toggleSave(id: string) {
    setSaved((current) => {
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // Private windows may refuse storage; the list then lasts until the tab closes.
      }
      return next;
    });
  }

  function toggleFilter(key: FilterKey, value: string) {
    setFilters((current) => {
      const values = current[key] as string[];
      const next = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
      return { ...current, [key]: next };
    });
  }

  const upcoming = useMemo(() => events.filter((e) => e.endDate >= today), [events, today]);
  const options = useMemo(() => optionsFrom(upcoming), [upcoming]);
  const dateRange = useMemo(() => rangeFor(range, today), [range, today]);
  const listing = useMemo(
    () => buildListing(upcoming, dateRange, filters),
    [upcoming, dateRange, filters],
  );
  const active = countActive(filters);

  // Only count saved events that still exist in the data.
  const savedEvents = useMemo(
    () =>
      events
        .filter((e) => saved.includes(e.id))
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [events, saved],
  );
  const savedUpcoming = savedEvents.filter((e) => e.endDate >= today);
  const savedPast = savedEvents.filter((e) => e.endDate < today);

  const card = (event: EventView, showDate = false) => (
    <li key={event.id}>
      <EventCard
        event={event}
        today={today}
        saved={saved.includes(event.id)}
        onToggleSave={toggleSave}
        showDate={showDate}
      />
    </li>
  );

  const filterGroups: { key: FilterKey; legend: string; values: string[]; label?: (v: string) => string }[] = [
    { key: 'categories', legend: 'Category', values: options.categories },
    { key: 'languages', legend: 'Language', values: vocab.languages },
    { key: 'associations', legend: 'Cultural association', values: vocab.culturalAssociations },
    { key: 'prices', legend: 'Price', values: PRICES, label: (v) => PRICE_LABELS[v as PriceType] },
  ];

  // In a range that starts today, always show a Today section, even when it is empty.
  const showsToday = dateRange.start === today;
  const todayGroup = listing.days.find((d) => d.date === today);
  const laterDays = listing.days.filter((d) => d.date !== today);
  const noneAtAll = listing.total === 0;

  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead__brand">
          <h1 className="wordmark">
            Majlis{' '}
            <span className="wordmark__ar" lang="ar" dir="rtl" aria-hidden="true">
              مجلس
            </span>
          </h1>
          <p className="masthead__line">
            Cultural events in Berlin, from independent spaces to the big houses.
          </p>
        </div>
        <nav className="nav" aria-label="Main">
          <button
            type="button"
            className="nav__item"
            aria-current={view === 'events' ? 'page' : undefined}
            onClick={() => setView('events')}
          >
            Events
          </button>
          <button
            type="button"
            className="nav__item"
            aria-current={view === 'saved' ? 'page' : undefined}
            onClick={() => setView('saved')}
          >
            Saved <span className="nav__count">{savedEvents.length}</span>
          </button>
        </nav>
      </header>

      {view === 'events' ? (
        <main>
          <div className="controls">
            <div className="ranges" role="group" aria-label="When">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  className="range"
                  aria-pressed={range === r.key}
                  onClick={() => setRange(r.key)}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="filters-toggle"
              aria-expanded={filtersOpen}
              aria-controls="filters"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              Filters{active > 0 ? ` (${active})` : ''}
            </button>
          </div>

          <section
            id="filters"
            className={`filters${filtersOpen ? ' filters--open' : ''}`}
            aria-label="Filters"
          >
            {filterGroups
              .filter((group) => group.values.length > 0)
              .map((group) => (
                <fieldset key={group.key} className="filter-group">
                  <legend>{group.legend}</legend>
                  <div className="chips">
                    {group.values.map((value) => (
                      <button
                        key={value}
                        type="button"
                        className="chip"
                        aria-pressed={(filters[group.key] as string[]).includes(value)}
                        onClick={() => toggleFilter(group.key, value)}
                      >
                        {group.label ? group.label(value) : value}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
          </section>

          <p className="summary" aria-live="polite">
            <span>
              {listing.total} {listing.total === 1 ? 'event' : 'events'}
            </span>
            {active > 0 && (
              <button type="button" className="link" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear {active === 1 ? 'filter' : `all ${active} filters`}
              </button>
            )}
          </p>

          {noneAtAll ? (
            <div className="empty">
              {active > 0 ? (
                <>
                  <p>Nothing matches these filters in this period.</p>
                  <button type="button" className="link" onClick={() => setFilters(EMPTY_FILTERS)}>
                    Clear filters
                  </button>
                </>
              ) : (
                <>
                  <p>Nothing is listed for this period yet.</p>
                  {range !== 'month' && (
                    <button type="button" className="link" onClick={() => setRange('month')}>
                      Show this month
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              {showsToday && (
                <section className="day" aria-labelledby="day-today">
                  <h2 id="day-today" className="day__heading">
                    <span className="day__today">Today</span> {formatDay(today)}
                  </h2>
                  {todayGroup ? (
                    <ul className="cards">{todayGroup.events.map((e) => card(e))}</ul>
                  ) : (
                    <p className="day__none">
                      No one-off events listed today
                      {listing.running.length > 0 ? '; see what is running below.' : '.'}
                    </p>
                  )}
                </section>
              )}
              {laterDays.map((day) => (
                <section key={day.date} className="day" aria-labelledby={`day-${day.date}`}>
                  <h2 id={`day-${day.date}`} className="day__heading">
                    {formatDay(day.date)}
                  </h2>
                  <ul className="cards">{day.events.map((e) => card(e))}</ul>
                </section>
              ))}
              {listing.running.length > 0 && (
                <section className="day day--running" aria-labelledby="day-running">
                  <h2 id="day-running" className="day__heading">
                    Exhibitions and longer runs
                  </h2>
                  <ul className="cards">{listing.running.map((e) => card(e))}</ul>
                </section>
              )}
            </>
          )}
        </main>
      ) : (
        <main>
          <h2 className="page-title">Saved events</h2>
          <p className="note">Your saved events are kept in this browser on this device only.</p>
          {savedEvents.length === 0 ? (
            <div className="empty">
              <p>Nothing saved yet. Use “Save” on any event to keep it here.</p>
              <button type="button" className="link" onClick={() => setView('events')}>
                Browse events
              </button>
            </div>
          ) : (
            <>
              {savedUpcoming.length > 0 && (
                <ul className="cards">{savedUpcoming.map((e) => card(e, true))}</ul>
              )}
              {savedPast.length > 0 && (
                <section className="day day--past" aria-labelledby="day-past">
                  <h2 id="day-past" className="day__heading">
                    Past
                  </h2>
                  <ul className="cards">{savedPast.map((e) => card(e, true))}</ul>
                </section>
              )}
            </>
          )}
        </main>
      )}

      <footer className="footer">
        <p>
          Majlis is an independent, non-commercial listing. Every event links to the organiser’s own
          page; check there before you go.
        </p>
      </footer>
    </div>
  );
}
