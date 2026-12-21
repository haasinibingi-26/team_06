import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  TicketCheck,
  User,
  Users,
} from 'lucide-react';
import BookmarkButton from '../components/BookmarkButton';
import CategoryBadge from '../components/CategoryBadge';
import CountdownTimer from '../components/CountdownTimer';
import EmptyState from '../components/EmptyState';
import { useAppData } from '../context/AppDataContext';
import { getCategoryStyle } from '../utils/categoryConfig';
import {
  formatEventDate,
  getEventStatus,
  isEventToday,
} from '../utils/dateUtils';

function EventDetails() {
  const { id } = useParams();
  const { events, getRegistrationCount } = useAppData();
  const [, setStatusTick] = useState(0);

  const handleTimerExpire = useCallback(() => {
    setStatusTick((n) => n + 1);
  }, []);

  const event = events.find((item) => item.id === id) || null;

  if (!event) {
    return (
      <div className="page-container">
        <EmptyState
          icon={AlertTriangle}
          title="Event Not Found"
          description={`We couldn't find an event matching ID "${id}". It may have been removed or the link may be incorrect.`}
          action={
            <div className="empty-btn-group">
              <Link to="/events" className="btn-primary">
                Browse All Events
              </Link>
              <Link to="/" className="btn-secondary">
                Go to Home
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const categoryStyle = getCategoryStyle(event.category);
  const CategoryIcon = categoryStyle.icon;

  const status = getEventStatus(event);
  const happeningToday = status === 'upcoming' && isEventToday(event);
  const registrationCount = getRegistrationCount(event.id);
  const availableSeats = Math.max(0, event.capacity - registrationCount);
  const fillPercent = Math.min(
    100,
    event.capacity > 0 ? Math.round((registrationCount / event.capacity) * 100) : 0
  );
  const isFull = availableSeats === 0;
  const isClosed = status === 'past' || status === 'live';

  let regStatusLabel = 'Open for Registration';
  let regStatusClass = 'status-upcoming';
  if (status === 'past') {
    regStatusLabel = 'Event Ended — Closed';
    regStatusClass = 'status-past';
  } else if (status === 'live') {
    regStatusLabel = 'Event In Progress';
    regStatusClass = 'status-live';
  } else if (isFull) {
    regStatusLabel = 'Sold Out — Full Capacity';
    regStatusClass = 'status-full';
  } else if (availableSeats <= 10) {
    regStatusLabel = `Closing Soon — ${availableSeats} left`;
    regStatusClass = 'status-today';
  }

  return (
    <div className="event-details-page">
      <Link to="/events" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Browse Events</span>
      </Link>

      <article className="details-card">
        {/* Banner Header */}
        <div
          className="details-banner"
          style={{ background: categoryStyle.gradient }}
        >
          <div className="banner-pattern" aria-hidden="true" />
          <div className="details-banner-content">
            <div className="details-banner-badges">
              <span className="banner-category-pill">
                <CategoryIcon size={14} aria-hidden="true" />
                {event.category}
              </span>
              {status === 'live' && (
                <span className="status-pill status-live">In Progress</span>
              )}
              {status === 'past' && (
                <span className="status-pill status-past">Ended</span>
              )}
              {happeningToday && (
                <span className="status-pill status-today">Happening Today</span>
              )}
              {status === 'upcoming' && !happeningToday && (
                <span className="status-pill status-upcoming">Upcoming</span>
              )}
            </div>

            <h1>{event.title}</h1>
            <p className="details-banner-org">Organized by {event.organizer}</p>
          </div>
        </div>

        {/* Body Layout */}
        <div className="details-layout">
          <div className="details-main">
            {status === 'upcoming' && (
              <CountdownTimer
                event={event}
                variant="full"
                onExpire={handleTimerExpire}
              />
            )}

            {status === 'live' && (
              <CountdownTimer event={event} variant="full" />
            )}

            <section className="details-section">
              <h2>About This Event</h2>
              <p className="details-description">{event.description}</p>
            </section>

            <section className="details-section">
              <h2>Event Information</h2>
              <div className="info-cards-grid">
                <div className="info-tile">
                  <span className="info-tile-icon">
                    <Calendar size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="info-tile-label">Date</span>
                    <strong>{formatEventDate(event.date, { month: 'long' })}</strong>
                  </div>
                </div>

                <div className="info-tile">
                  <span className="info-tile-icon">
                    <Clock size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="info-tile-label">Time</span>
                    <strong>{event.time || 'To be announced'}</strong>
                  </div>
                </div>

                <div className="info-tile">
                  <span className="info-tile-icon">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="info-tile-label">Venue</span>
                    <strong>{event.venue}</strong>
                  </div>
                </div>

                <div className="info-tile">
                  <span className="info-tile-icon">
                    <User size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="info-tile-label">Organizer</span>
                    <strong>{event.organizer}</strong>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Sidebar Action Card */}
          <aside className="details-sidebar">
            <div className="action-card">
              <div className="action-card-top">
                <CategoryBadge category={event.category} />
                <span className={`status-pill ${regStatusClass}`}>
                  {regStatusLabel}
                </span>
              </div>

              <div className="capacity-summary">
                <div className="capacity-numbers">
                  <div>
                    <span className="cap-big">{availableSeats}</span>
                    <span className="cap-label">Available Seats</span>
                  </div>
                  <div className="cap-right">
                    <span className="cap-total">
                      <Users size={14} aria-hidden="true" />
                      {registrationCount} / {event.capacity}
                    </span>
                    <span className="cap-label">Registered</span>
                  </div>
                </div>

                <div className="seat-progress-track seat-progress-lg">
                  <div
                    className={`seat-progress-fill ${
                      isFull ? 'is-full' : fillPercent >= 75 ? 'is-high' : ''
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
                <p className="capacity-hint">
                  {fillPercent}% of venue capacity filled
                </p>
              </div>

              <div className="action-card-buttons">
                {!isClosed && !isFull ? (
                  <Link
                    to={`/register/${event.id}`}
                    className="btn-primary btn-lg btn-block"
                  >
                    <TicketCheck size={18} aria-hidden="true" />
                    <span>Register for Event</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn-primary btn-lg btn-block"
                    disabled
                  >
                    {status === 'past'
                      ? 'Registration Closed'
                      : status === 'live'
                      ? 'Event Already Started'
                      : 'Event Full'}
                  </button>
                )}

                <BookmarkButton
                  eventId={event.id}
                  eventTitle={event.title}
                  variant="button"
                  className="btn-block"
                />
              </div>

              <div className="action-card-note">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Instant confirmation · Saved in My Registrations</span>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}

export default EventDetails;
