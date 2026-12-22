export type PriceType = 'free' | 'donation' | 'paid' | 'unknown';

/** An event as the page needs it: organisation and venue already looked up. */
export interface EventView {
  id: string;
  title: string;
  description: string;
  /** Local Berlin date, YYYY-MM-DD. */
  startDate: string;
  /** HH:MM, if the source gives a time. */
  startTime?: string;
  /** Equals startDate for single-day events. */
  endDate: string;
  endTime?: string;
  venueName: string;
  district?: string;
  organisers: string[];
  category: string;
  languages: string[];
  culturalAssociations: string[];
  price: { type: PriceType; text?: string };
  /** The event's own page; cards link here. */
  url: string;
  image?: string;
  cancelled: boolean;
  verified: boolean;
  lastChecked: string;
}

export type RangeKey = 'week' | 'month' | 'next-month';

export interface DateRange {
  start: string;
  end: string;
}

export interface Filters {
  categories: string[];
  languages: string[];
  associations: string[];
  prices: PriceType[];
}
