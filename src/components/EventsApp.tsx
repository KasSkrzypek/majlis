import { useEffect, useMemo, useRef, useState } from 'react';
import { berlinToday, formatDayShort, rangeFor } from '../lib/dates';
import { EMPTY_FILTERS, buildListing, countActive, optionsFrom } from '../lib/filter';
import type { EventView, Filters, PriceType, RangeKey } from '../lib/types';
import EventCard, { PRICE_LABELS } from './EventCard';
import Squiggle from './Squiggle';

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: 'next-month', label: 'Next month' },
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
  const closeRef = useRef<HTMLButtonElement>(null);

  // On phones the filters open as a full-screen sheet: focus it, and let Escape close it.
  useEffect(() => {
    if (!filtersOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtersOpen]);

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

  const filterGroups: { key: FilterKey; legend: string; values: string[] }[] = [
    { key: 'categories', legend: 'Category', values: options.categories },
    { key: 'languages', legend: 'Language', values: vocab.languages },
    { key: 'associations', legend: 'Cultural association', values: vocab.culturalAssociations },
    { key: 'prices', legend: 'Price', values: PRICES },
  ];

  const labelFor = (key: FilterKey, value: string) =>
    key === 'prices' ? PRICE_LABELS[value as PriceType] : value;
  const activeList = (Object.keys(PARAMS) as FilterKey[]).flatMap((key) =>
    (filters[key] as string[]).map((value) => ({ key, value })),
  );
  const nextRange: { key: RangeKey; label: string } | null =
    range === 'week'
      ? { key: 'month', label: 'This month' }
      : range === 'month'
        ? { key: 'next-month', label: 'Next month' }
        : null;

  // Days with nothing on are left out, today included.
  const todayGroup = listing.days.find((d) => d.date === today);
  const laterDays = listing.days.filter((d) => d.date !== today);
  const noneAtAll = listing.total === 0;

  return (
    <div className="app">
      <header className="top">
        <a className="brand" href="./" aria-label="Majlis, home">
          <span className="brand__script" lang="fa" dir="rtl" aria-hidden="true">
            مجلس
          </span>
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name" aria-hidden="true">
            Majlis
          </span>
        </a>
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
          <h1 className="title">Events</h1>
          <p className="tagline">
            Cultural events in Berlin, from independent spaces to the big houses.
          </p>

          <div className="ranges" role="group" aria-label="When">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                className="chip"
                aria-pressed={range === r.key}
                onClick={() => setRange(r.key)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Squiggle variant={1} />

          <div className="active">
            {activeList.map(({ key, value }) => (
              <button
                key={`${key}-${value}`}
                type="button"
                className="active__item"
                aria-label={`Remove filter: ${labelFor(key, value)}`}
                onClick={() => toggleFilter(key, value)}
              >
                {labelFor(key, value)}
                <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
                  <path d="M1 1l8 8M9 1l-8 8" />
                </svg>
              </button>
            ))}
            <button
              type="button"
              className="filters-toggle"
              aria-expanded={filtersOpen}
              aria-controls="filters"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? '– Hide filters' : '+ Filter'}
            </button>
          </div>

          <section
            id="filters"
            className={`filters${filtersOpen ? ' filters--open' : ''}`}
            aria-label="Filters"
          >
            <div className="filters__head">
              <h2 className="filters__title">Filters</h2>
              <button
                ref={closeRef}
                type="button"
                className="filters__close"
                onClick={() => setFiltersOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="filters__rule">
              <Squiggle />
            </div>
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
                        {labelFor(group.key, value)}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            <div className="filters__foot">
              <button type="button" className="link" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear all
              </button>
              <button type="button" className="filters__show" onClick={() => setFiltersOpen(false)}>
                Show {listing.total} {listing.total === 1 ? 'event' : 'events'}
              </button>
            </div>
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
                  {range === 'week' && (
                    <button type="button" className="link" onClick={() => setRange('month')}>
                      Show this month
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              {todayGroup && (
                <section className="day" aria-labelledby="day-today">
                  <h2 id="day-today" className="day__heading">
                    {formatDayShort(today)} <span className="day__today">Today</span>
                  </h2>
                  <Squiggle />
                  <ul className="cards">{todayGroup.events.map((e) => card(e))}</ul>
                </section>
              )}
              {laterDays.map((day, index) => (
                <section key={day.date} className="day" aria-labelledby={`day-${day.date}`}>
                  <h2 id={`day-${day.date}`} className="day__heading">
                    {formatDayShort(day.date)}
                  </h2>
                  <Squiggle variant={index + 1} />
                  <ul className="cards">{day.events.map((e) => card(e))}</ul>
                </section>
              ))}
              {listing.running.length > 0 && (
                <section className="day day--running" aria-labelledby="day-running">
                  <h2 id="day-running" className="day__heading">
                    Exhibitions and longer runs
                  </h2>
                  <Squiggle variant={2} />
                  <ul className="cards">{listing.running.map((e) => card(e))}</ul>
                </section>
              )}
            </>
          )}

          {nextRange && (
            <button
              type="button"
              className="next"
              onClick={() => {
                setRange(nextRange.key);
                window.scrollTo({ top: 0 });
              }}
            >
              {nextRange.label} →
            </button>
          )}
        </main>
      ) : (
        <main>
          <h1 className="title">Saved</h1>
          <p className="tagline">Your saved events are kept in this browser on this device only.</p>
          <Squiggle variant={1} />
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
                <ul className="cards cards--saved">{savedUpcoming.map((e) => card(e, true))}</ul>
              )}
              {savedPast.length > 0 && (
                <section className="day day--past" aria-labelledby="day-past">
                  <h2 id="day-past" className="day__heading">
                    Past
                  </h2>
                  <Squiggle />
                  <ul className="cards">{savedPast.map((e) => card(e, true))}</ul>
                </section>
              )}
            </>
          )}
        </main>
      )}

      <footer className="footer">
        <Squiggle variant={2} />
        <p>
          Majlis is an independent, non-commercial listing. Every event links to the organiser’s own
          page; check there before you go.
        </p>
      </footer>
    </div>
  );
}
