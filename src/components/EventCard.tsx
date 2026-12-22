import { formatShort } from '../lib/dates';
import { isLongRunning } from '../lib/filter';
import type { EventView } from '../lib/types';

export const PRICE_LABELS = {
  free: 'Free',
  donation: 'Donation-based',
  paid: 'Paid',
  unknown: 'Price not stated',
} as const;

// Arabic-script titles (Arabic, Persian, Kurdish Sorani, Urdu) need more line height.
const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** The line above the title: dates for long runs, saved items and multi-day events. */
function whenLine(event: EventView, today: string, showDate: boolean): string {
  const sameYear = event.endDate.slice(0, 4) === today.slice(0, 4);
  if (isLongRunning(event)) {
    return event.startDate > today
      ? `Opens ${formatShort(event.startDate)}, until ${formatShort(event.endDate, !sameYear)}`
      : `Until ${formatShort(event.endDate, !sameYear)}`;
  }
  const parts: string[] = [];
  if (showDate) {
    parts.push(formatShort(event.startDate, !sameYear));
    if (event.startTime) parts.push(event.startTime);
  }
  if (event.endDate !== event.startDate) parts.push(`until ${formatShort(event.endDate)}`);
  return parts.join(' · ');
}

function priceText(event: EventView): string | null {
  const { type, text } = event.price;
  if (type === 'unknown') return null;
  if (type === 'paid') return text || PRICE_LABELS.paid;
  return PRICE_LABELS[type];
}

interface Props {
  event: EventView;
  today: string;
  saved: boolean;
  onToggleSave: (id: string) => void;
  /** Show the date on the card (used where cards are not under a day heading). */
  showDate?: boolean;
}

export default function EventCard({ event, today, saved, onToggleSave, showDate = false }: Props) {
  // Under a day heading the start time sits in its own column, as in a programme.
  const timed = !showDate && !isLongRunning(event);
  const when = whenLine(event, today, showDate);
  const price = priceText(event);
  const priceNote =
    event.price.type !== 'paid' && event.price.text ? event.price.text : null;
  const highlight = event.price.type === 'free' || event.price.type === 'donation';
  const where = [event.venueName, event.district].filter(Boolean).join(', ');
  const organisers = event.organisers.filter((name) => name !== event.venueName);
  const tags = [...event.languages, ...event.culturalAssociations];
  const rtlTitle = ARABIC_SCRIPT.test(event.title);

  return (
    <article
      className={`card${timed ? ' card--timed' : ''}${event.cancelled ? ' card--cancelled' : ''}`}
    >
      {timed && <p className="card__time">{event.startTime ?? ''}</p>}
      <div className="card__body">
        {when && <p className="card__when">{when}</p>}
        <h3 className={`card__title${rtlTitle ? ' card__title--script' : ''}`}>
          <a href={event.url} target="_blank" rel="noopener noreferrer" dir="auto">
            {event.title}
            <span className="sr-only"> (opens the event page in a new tab)</span>
          </a>
        </h3>
        <p className="card__meta">
          {event.cancelled && <strong className="card__cancelled">Cancelled · </strong>}
          {where}
          {organisers.length > 0 && <> · by {organisers.join(', ')}</>}
          {' · '}
          {event.category}
          {price && (
            <>
              {' · '}
              <span className={highlight ? 'price price--highlight' : 'price'}>{price}</span>
              {priceNote && <> {priceNote}</>}
            </>
          )}
        </p>
        {event.description && (
          <p className="card__desc" dir="auto">
            {event.description}
          </p>
        )}
        {tags.length > 0 && (
          <ul className="card__tags" aria-label="Language and cultural association">
            {tags.map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="card__foot">
          <span className="card__checked">
            {event.verified ? 'Checked' : 'Unverified, last looked at'}{' '}
            {formatShort(event.lastChecked)}
          </span>
          <button
            type="button"
            className="save"
            aria-pressed={saved}
            aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${event.title}`}
            onClick={() => onToggleSave(event.id)}
          >
            <svg viewBox="0 0 16 20" width="11" height="14" aria-hidden="true">
              <path
                d="M2 1.5h12v17l-6-4.5-6 4.5z"
                fill={saved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  );
}
