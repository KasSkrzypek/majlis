import { z } from 'astro/zod';

// The shape of the files in /data. The site build fails if a file does not match,
// so a typo in the data cannot reach the published page.

export const CATEGORIES = [
  'Exhibition',
  'Music and sound',
  'Film',
  'Performance',
  'Talks and literature',
  'Workshop',
  'Festival',
] as const;

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase-with-hyphens');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');
const dateOrDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/, 'YYYY-MM-DD or YYYY-MM-DDTHH:MM');

export const organisationSchema = z
  .object({
    id,
    name: z.string().min(1),
    website: z.string().url().optional(),
    type: z
      .enum([
        'institution',
        'independent space',
        'collective',
        'promoter',
        'community initiative',
        'festival',
      ])
      .optional(),
    description: z.string().optional(),
    notes: z.string().optional(),
  })
  .strict();

export const venueSchema = z
  .object({
    id,
    name: z.string().min(1),
    address: z.string().optional(),
    district: z.string().optional(),
  })
  .strict();

export const eventSchema = z
  .object({
    id,
    title: z.string().min(1),
    description: z.string().default(''),
    start: dateOrDateTime,
    end: dateOrDateTime.optional(),
    venueId: id,
    organiserIds: z.array(id).min(1),
    category: z.enum(CATEGORIES),
    languages: z.array(z.string()).default([]),
    culturalAssociations: z.array(z.string()).default([]),
    price: z.object({
      type: z.enum(['free', 'donation', 'paid', 'unknown']),
      text: z.string().optional(),
    }),
    sourceUrl: z.string().url(),
    ticketUrl: z.string().url().optional(),
    image: z.string().url().optional(),
    cancelled: z.boolean().default(false),
    verification: z.object({
      status: z.enum(['verified', 'unverified']),
      lastChecked: date,
    }),
  })
  .strict();

export type Organisation = z.infer<typeof organisationSchema>;
export type Venue = z.infer<typeof venueSchema>;
export type EventRecord = z.infer<typeof eventSchema>;
