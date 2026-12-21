import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
} from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import CategoryBadge from './CategoryBadge';
import CountdownTimer from './CountdownTimer';
import { useAppData } from '../context/AppDataContext';
import { getCategoryStyle } from '../utils/categoryConfig';
import {
  formatEventDate,
  getEventStatus,
  isEventToday,
} from '../utils/dateUtils';

function EventCard({ event }) {
  const { getRegistrationCount } = useAppData();
  const [, setStatusTick] = useState(0);

  const handleTimerExpire = useCallback(() => {
    setStatusTick((n) => n + 1);
  }, []);

  const categoryStyle = getCategoryStyle(event.category);
  const CategoryIcon = categoryStyle.icon;

  const status = getEventStatus(event);
  const happeningToday = status === 'upcoming' && isEventToday(event);
  const registeredCount = getRegistrationCount(event.id);
  const remainingSeats = Math.max(0, event.capacity - registeredCount);
  const fillPercent = Math.min(
    100,
    event.capacity > 0 ? Math.round((registeredCount / event.capacity) * 100) : 0
  );
  const isFull = remainingSeats === 0;
  const isClosed = status === 'past' || status === 'live';

  const shortDescription =
    event.description.length > 105
      ? `${event.description.slice(0, 105).trim()}...`
      : event.description;

  let statusPill = null;
  if (status === 'live') {
    statusPill = <span className="status-pill status-live">In Progress</span>;
  } else if (status === 'past') {
    statusPill = <span className="status-pill status-past">Ended</span>;
  } else if (happeningToday) {
    statusPill = <span className="status-pill status-today">Today</span>;
  } else if (status === 'upcoming') {
    statusPill = <span className="status-pill status-upcoming">Upcoming</span>;
  } else {
    statusPill = <span className="status-pill status-past">Date TBD</span>;
  }

  return (
    <article className={`event-card ${status === 'past' ? 'event-card-past' : ''}`}>
      <Link
        to={`/events/${event.id}`}
        className="event-card-banner"
        style={{ background: categoryStyle.gradient }}
        aria-label={`View details for ${event.title}`}
      >
        <div className="banner-pattern" aria-hidden="true" />
        <div className="banner-top-row">
          {statusPill}
          <BookmarkButton eventId={event.id} eventTitle={event.title} />
        </div>
        <div className="banner-center-icon" aria-hidden="true">
          <CategoryIcon size={34} strokeWidth={1.75} />
        </div>
      </Link>

      <div className="event-card-body">
        <div className="event-card-tags">
          <CategoryBadge category={event.category} size="sm" />
          {isFull && !isClosed && (
            <span className="seat-tag seat-tag-full">Sold Out</span>
          )}
          {!isFull && !isClosed && remainingSeats <= 10 && (
            <span className="seat-tag seat-tag-low">Only {remainingSeats} left</span>
          )}
        </div>

        <h3 className="event-card-title">
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>

        <p className="event-description">{shortDescription}</p>

        {status === 'upcoming' && (
          <CountdownTimer
            event={event}
            variant="compact"
            onExpire={handleTimerExpire}
          />
        )}

        <div className="event-meta">
          <p>
            <Calendar size={14} aria-hidden="true" />
            <span>{formatEventDate(event.date)}</span>
          </p>
          {event.time && (
            <p>
              <Clock size={14} aria-hidden="true" />
              <span>{event.time}</span>
            </p>
          )}
          <p>
            <MapPin size={14} aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
          <p>
            <User size={14} aria-hidden="true" />
            <span>{event.organizer}</span>
          </p>
        </div>

        <div className="seat-meter">
          <div className="seat-meter-label">
            <span>
              <Users size={13} aria-hidden="true" />
              {registeredCount} / {event.capacity} registered
            </span>
            <span className={isFull ? 'text-danger' : 'text-muted'}>
              {isFull ? 'Full' : `${remainingSeats} left`}
            </span>
          </div>
          <div className="seat-progress-track">
            <div
              className={`seat-progress-fill ${
                isFull ? 'is-full' : fillPercent >= 75 ? 'is-high' : ''
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <div className="event-card-actions">
          <Link to={`/events/${event.id}`} className="btn-secondary btn-sm btn-flex">
            <span>Details</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          {!isClosed && !isFull ? (
            <Link to={`/register/${event.id}`} className="btn-primary btn-sm btn-flex">
              Register
            </Link>
          ) : (
            <span className="btn-disabled-pill">
              {status === 'past' ? 'Closed' : status === 'live' ? 'Started' : 'Full'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default EventCard;
