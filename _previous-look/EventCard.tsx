import { formatShort } from '../lib/dates';
import { isLongRunning } from '../lib/filter';
import type { EventView } from '../lib/types';

export const PRICE_LABELS = {
  free: 'Free',
  donation: 'Donation-based',
  paid: 'Paid',
  unknown: 'Price not stated',
} as const;

function whenText(event: EventView, today: string, showDate: boolean): string {
  const sameYear = event.endDate.slice(0, 4) === today.slice(0, 4);
  if (isLongRunning(event)) {
    return event.startDate > today
      ? `Opens ${formatShort(event.startDate)}, until ${formatShort(event.endDate, !sameYear)}`
      : `Until ${formatShort(event.endDate, !sameYear)}`;
  }
  const parts: string[] = [];
  if (showDate) parts.push(formatShort(event.startDate, !sameYear));
  if (event.startTime) parts.push(event.startTime);
  if (event.endDate !== event.startDate) parts.push(`until ${formatShort(event.endDate)}`);
  return parts.join(' · ');
}

function priceText(event: EventView): string | null {
  const { type, text } = event.price;
  if (type === 'unknown') return null;
  if (type === 'paid') return text || PRICE_LABELS.paid;
  return text && text.toLowerCase() !== type ? `${PRICE_LABELS[type]} · ${text}` : PRICE_LABELS[type];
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
  const when = whenText(event, today, showDate);
  const price = priceText(event);
  const where = [event.venueName, event.district].filter(Boolean).join(', ');
  const organisers = event.organisers.filter((name) => name !== event.venueName);

  return (
    <article className={`card${event.cancelled ? ' card--cancelled' : ''}`}>
      <p className="card__meta">
        {event.cancelled && <strong className="card__cancelled">Cancelled</strong>}
        {when && <span className="card__when">{when}</span>}
        <span>{event.category}</span>
      </p>
      <h3 className="card__title">
        <a href={event.url} target="_blank" rel="noopener noreferrer" dir="auto">
          {event.title}
          <span className="card__out" aria-hidden="true"> ↗</span>
          <span className="sr-only"> (opens the event page in a new tab)</span>
        </a>
      </h3>
      <p className="card__where">
        {where}
        {organisers.length > 0 && <span> · by {organisers.join(', ')}</span>}
      </p>
      {event.description && (
        <p className="card__desc" dir="auto">
          {event.description}
        </p>
      )}
      <ul className="card__tags" aria-label="Details">
        {event.languages.map((l) => (
          <li key={`l-${l}`} className="tag tag--language">
            {l}
          </li>
        ))}
        {event.culturalAssociations.map((a) => (
          <li key={`a-${a}`} className="tag tag--association">
            {a}
          </li>
        ))}
        {price && <li className="tag tag--price">{price}</li>}
      </ul>
      <div className="card__foot">
        <span className="card__checked">
          {event.verified ? 'Checked' : 'Unverified, last looked at'} {formatShort(event.lastChecked)}
        </span>
        <button
          type="button"
          className="save"
          aria-pressed={saved}
          aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${event.title}`}
          onClick={() => onToggleSave(event.id)}
        >
          <svg viewBox="0 0 16 20" width="12" height="15" aria-hidden="true">
            <path
              d="M2 1.5h12v17l-6-4.5-6 4.5z"
              fill={saved ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}
