# Majlis

An independent listing of cultural events in Berlin. One static page: no backend, no accounts, no AI calls at runtime.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:4321/majlis/

- `npm test` runs the date and filter tests.
- `npm run build` validates the data and writes the site to `dist/`. The build fails if the data has a mistake.

## Add or change an event

All content lives in four files in `data/`:

| File | Holds |
|---|---|
| `organisations.json` | who organises events |
| `venues.json` | where events happen |
| `vocab.json` | the languages and cultural associations offered as filters |
| `events.json` | the events; each points to a venue and one or more organisations by `id` |

An event looks like this:

```json
{
  "id": "2027-01-14-example-reading",
  "title": "Example reading",
  "description": "One or two plain sentences, in your own words.",
  "start": "2027-01-14T19:30",
  "end": "2027-01-14T21:00",
  "venueId": "example-venue",
  "organiserIds": ["example-organisation"],
  "category": "Talks and literature",
  "languages": ["German", "Persian"],
  "culturalAssociations": ["Persian"],
  "price": { "type": "donation", "text": "suggested €5" },
  "sourceUrl": "https://example.org/events/reading",
  "verification": { "status": "verified", "lastChecked": "2026-12-22" }
}
```

Rules:

- `start` and `end` are Berlin local time: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM`. Leave `end` out for a single evening.
- `category` is one of: Exhibition, Music and sound, Film, Performance, Talks and literature, Workshop, Festival.
- `price.type` is `free`, `donation`, `paid` or `unknown`.
- `culturalAssociations` records how the organisers describe the event. Leave it empty if they do not; never infer it from names. Every value used must be listed in `vocab.json`.
- The language filter shows only the languages listed in `vocab.json`; an event can still name other languages, which appear on its card.
- `sourceUrl` is the organiser's own page for the event. Cards link to `ticketUrl` if present, otherwise to `sourceUrl`.
- Set `"cancelled": true` to mark a cancelled event instead of deleting it.
- Events running longer than 7 days appear once under "Exhibitions and longer runs" instead of on every day.

## How it works

- `src/lib/schema.ts` defines the data shape; `src/lib/data.ts` validates and joins the files at build time.
- `src/lib/dates.ts` and `src/lib/filter.ts` hold the time-range and filter logic (tested in `tests/`).
- `src/components/EventsApp.tsx` is the page. Filters and the time range are kept in the address bar; saved events are kept in the browser's local storage.
- `src/styles/global.css` starts with design tokens (colours, type, spacing) to replace once the design is chosen.

## Publish

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`. The site is configured for `https://kasskrzypek.github.io/majlis/` in `astro.config.mjs`.
