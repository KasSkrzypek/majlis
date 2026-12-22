import { z } from 'astro/zod';
import eventsJson from '../../data/events.json';
import organisationsJson from '../../data/organisations.json';
import venuesJson from '../../data/venues.json';
import vocabJson from '../../data/vocab.json';
import { addDays } from './dates';
import { eventSchema, organisationSchema, venueSchema } from './schema';
import type { EventView } from './types';

function parse<T extends z.ZodTypeAny>(file: string, schema: T, raw: unknown): z.infer<T>[] {
  const result = z.array(schema).safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues
      .map((i) => `  ${file}[${i.path.join('.')}]: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid data in ${file}:\n${problems}`);
  }
  return result.data;
}

function unique<T extends { id: string }>(file: string, records: T[]): Map<string, T> {
  const map = new Map<string, T>();
  for (const record of records) {
    if (map.has(record.id)) throw new Error(`${file}: duplicate id "${record.id}"`);
    map.set(record.id, record);
  }
  return map;
}

const vocabSchema = z
  .object({ languages: z.array(z.string()), culturalAssociations: z.array(z.string()) })
  .strict();

/** The values offered in the language and cultural association filters (data/vocab.json). */
export function loadVocab() {
  return vocabSchema.parse(vocabJson);
}

/** How long a finished event stays in the page data, so saved lists can show it as past. */
const KEEP_PAST_DAYS = 30;

/** Read, validate and join the data files. Throws (and fails the build) on any error. */
export function loadEvents(today: string): EventView[] {
  const organisations = unique(
    'organisations.json',
    parse('organisations.json', organisationSchema, organisationsJson),
  );
  const venues = unique('venues.json', parse('venues.json', venueSchema, venuesJson));
  const events = unique('events.json', parse('events.json', eventSchema, eventsJson));
  const cutoff = addDays(today, -KEEP_PAST_DAYS);
  const vocab = loadVocab();

  const views: EventView[] = [];
  for (const event of events.values()) {
    const venue = venues.get(event.venueId);
    if (!venue) throw new Error(`events.json: "${event.id}" has unknown venueId "${event.venueId}"`);
    const organisers = event.organiserIds.map((orgId) => {
      const org = organisations.get(orgId);
      if (!org) throw new Error(`events.json: "${event.id}" has unknown organiserId "${orgId}"`);
      return org.name;
    });
    for (const association of event.culturalAssociations) {
      if (!vocab.culturalAssociations.includes(association)) {
        throw new Error(
          `events.json: "${event.id}" uses cultural association "${association}", which is not in vocab.json`,
        );
      }
    }
    const [startDate, startTime] = event.start.split('T');
    const [endDate, endTime] = (event.end ?? startDate).split('T');
    if (endDate < startDate) throw new Error(`events.json: "${event.id}" ends before it starts`);
    if (endDate < cutoff) continue;

    views.push({
      id: event.id,
      title: event.title,
      description: event.description,
      startDate,
      startTime,
      endDate,
      endTime,
      venueName: venue.name,
      district: venue.district,
      organisers,
      category: event.category,
      languages: event.languages,
      culturalAssociations: event.culturalAssociations,
      price: event.price,
      url: event.ticketUrl ?? event.sourceUrl,
      image: event.image,
      cancelled: event.cancelled,
      verified: event.verification.status === 'verified',
      lastChecked: event.verification.lastChecked,
    });
  }
  return views;
}
