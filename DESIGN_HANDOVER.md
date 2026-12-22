# Majlis: design handover (MVP)

The site is called **Majlis**. The word (مجلس) means a gathering or a room where people sit together, and is shared across Arabic, Persian, Urdu, Kurdish, Turkish and other languages. Please design a wordmark for it; a version that pairs the Latin and Arabic-script spellings is welcome as an option, not a requirement.

## What you are designing

A single page: an independent listing of cultural events in Berlin (all districts), with an emphasis on independent, migrant-led and under-the-radar scenes that conventional listings miss.

This brief covers the MVP only. A "Later" section at the end lists what will follow, so the design can leave room for it. Please do not design the later items now.

## Jobs to be done

1. **See what is on.** As a visitor I can check which cultural events are happening this week, this month and next month.
2. **Go to the event.** As a visitor I can open the event's own link in a new tab to read details or buy tickets. There is no event detail page on this site.
3. **Narrow it down.** As a visitor I can filter by language, category and cultural association (for example Arabic, Persian, Afghan, Kurdish).
4. **Save for later.** As a visitor I can save an event and come back to a list of my saved events. Saved events are stored in the visitor's own browser; there are no accounts.

## Who it is for

People in Berlin who already go to cultural events and are tired of the same big listings. They read English or German, often a third language, and they use their phone on the U-Bahn to decide where to go tonight or this weekend.

## How it should feel

An independent cultural publication, not a municipal event database and not a ticketing site.

- Editorial and typography-led. Type does most of the work; images are a bonus.
- Minimal, elegant, functional. Calm enough to read, with enough character to feel like someone's point of view.
- Equal weight for small and large. A poetry reading in a Neukölln back room gets the same card as a Gropius Bau exhibition. Nothing in the design should rank by size, popularity or institution.

Avoid: gamification, badges, popularity counts, "trending", star ratings, advertising slots, stock-photo heroes, generic startup gradients, and orientalist or folkloric visual clichés for any community. The visual language must belong to no single community and be respectful to all.

## Hard constraints

1. **Static site.** Astro with React islands, hosted on GitHub Pages. No backend, no login. All filtering runs in the browser.
2. **Images are unreliable.** Many events will have no image. Every card must look complete with no image at all.
3. **Many scripts.** Titles and artist names will appear in Latin, Arabic/Persian script (right-to-left), Armenian, Cyrillic and others, sometimes mixed in one line. Choose typefaces with a matching companion for Arabic script at minimum, show how an RTL title sits inside an otherwise LTR card, and keep line-height generous enough for Arabic and Persian diacritics.
4. **Free fonts only**, open licence (for example SIL OFL), self-hostable.
5. **Accessibility:** WCAG 2.1 AA contrast, visible focus states, 44px touch targets, keyboard operable, respects reduced motion.
6. **Light theme only for now.** Define colours as tokens so a dark theme can be added later.
7. **Mobile first.** Design at 375px first, then 1280px.

## The screen: Events (home page)

### Masthead
Wordmark, one line saying what this is, and a link to **Saved** with a count of saved events. Leave room for two or three more navigation items later.

### Default view
On arrival the page shows **This week**, with events grouped by day. Days with nothing scheduled are left out; today's heading carries a "Today" label when it has events.

### Time range
A control to switch the range: **This week, This month, Next month**. One is active at a time.

### Filters
Four filters, usable together, each allowing several values:

1. **Category**: Exhibition, Music and sound, Film, Performance, Talks and literature, Workshop, Festival.
2. **Language**: the language(s) the event is held in, for example German, English, Arabic, Persian, Kurdish, Turkish, or "no language needed".
3. **Cultural association**: for example Arab, Persian/Iranian, Afghan, Kurdish, Armenian, South Asian. This reflects how the organisers describe the event. Many events will have none; that is normal and should not look like missing data.
4. **Price**: free, donation-based, paid.

Show active filters as removable chips, with a result count and "clear all". On mobile, filters open in a sheet; show both closed and open states.

### Event card
The whole card is a link to the event's own page and opens in a new tab; show that it leads off-site. Fields:

- Title
- Date and time (a single evening, a multi-day festival, or an exhibition running for months)
- Venue name and district (plain text, not a filter)
- Organiser name (plain text)
- Category
- Language(s)
- Cultural association, if any
- Price: an amount, "free" or "donation-based"
- Short description, two or three lines
- Image, if any
- "Last checked" date, as a quiet mark of trust

Each card also has a **save** control, separate from the card link, with clear saved and unsaved states. Use a plain bookmark-style control with a text label for screen readers; no hearts or like counts.

Open problem to solve: months-long exhibitions must not drown the one-night events in a day-by-day list.

### Saved view
The same list, showing only saved events, in date order. Events can be removed from here. Include one quiet line explaining that saved events are kept on this device only. Events whose date has passed move to a "past" group at the bottom or drop off; please propose which.

### Footer
A short "about" line and a "suggest an event" email link.

## Components and states

- Event card, with image and without.
- Time-range control.
- Filter group, filter chip, mobile filter sheet.
- Tags for category, language, cultural association and price; distinct from one another without becoming a rainbow.
- Save control (unsaved, saved, focus) and the Saved link with count.
- States: nothing saved yet, a saved event that was cancelled, no results for the chosen filters (with a way out, such as loosening one filter), event cancelled, missing image, very long title, title in RTL script.

## Content for mockups

Use these real Berlin organisations as organiser names:
Tehran Contemporary Sounds, Majal, Villa Kuriosum, Tzkrtī, SAVVY Contemporary, HKW, KW Institute for Contemporary Art, nGbK, Gropius Bau, daadgalerie, ifa Galerie, C/O Berlin, Berlinische Galerie, Akademie der Künste, ACUD Galerie, PANDA platforma, Spore Initiative, Hotel Continental, Multaka, JIWAR, Rahaavi Studio, Navenda Çanda Rojava, ausland, Flutgraben, anorak.

**Invent the events.** Do not present made-up events, dates, artists or collaborations as the real programme of these organisations; mark sample content clearly as placeholder (for example a "sample data" note on each frame). Make the sample set varied: a free poetry reading, a months-long exhibition, a donation-based concert, a club night, a documentary screening, a textile workshop, a lecture, and at least one title in Persian or Arabic script.

Interface language is English. Event descriptions stay in whatever language the organiser wrote them.

## What I need back

1. Two or three distinct visual directions for this screen at 375px and 1280px, so I can choose one.
2. The chosen direction completed, including the mobile filter sheet and all states above.
3. A small design system as CSS custom properties: colour tokens, type scale with font names and weights, spacing scale, radii and borders.

## Later (do not design now, but do not block)

1. A directory of organisations and spaces, with a page per organisation showing its events and collaborators
2. District filter and map view
3. Text search, more filters (venue, format, price range)
4. Calendar month view, dark theme, edited sections such as "Under the radar" and "New discoveries"
5. Saved events synced across devices, "add to calendar", sharing a saved list
6. Artist pages and a visual graph of connections between organisations
