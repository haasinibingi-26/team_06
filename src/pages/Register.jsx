import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import CategoryBadge from '../components/CategoryBadge';
import EmptyState from '../components/EmptyState';
import RegistrationForm from '../components/RegistrationForm';
import { useAppData } from '../context/AppDataContext';
import {
  compareNearestUpcoming,
  formatEventDate,
  getEventStatus,
  isEventUpcoming,
} from '../utils/dateUtils';

function Register() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, getRegistrationCount } = useAppData();

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => compareNearestUpcoming(a, b)),
    [events]
  );

  const defaultEventId = useMemo(() => {
    const firstOpen = sortedEvents.find(
      (evt) => isEventUpcoming(evt) && getRegistrationCount(evt.id) < evt.capacity
    );
    return firstOpen?.id || sortedEvents[0]?.id || '';
  }, [sortedEvents, getRegistrationCount]);

  const [selectedId, setSelectedId] = useState(defaultEventId);
  const activeEventId = id || selectedId;
  const event = activeEventId
    ? events.find((item) => item.id === activeEventId) || null
    : null;

  if (!event) {
    return (
      <div className="page-container">
        <EmptyState
          icon={AlertTriangle}
          title="Event Not Found"
          description={
            id
              ? `No event matches ID "${id}". Please pick an available event to register.`
              : 'There are currently no events available for registration.'
          }
          action={
            <div className="empty-btn-group">
              <Link to="/events" className="btn-primary">
                Browse Events
              </Link>
              <Link to="/organizer" className="btn-secondary">
                Organizer Dashboard
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const status = getEventStatus(event);
  const registeredCount = getRegistrationCount(event.id);
  const remainingSeats = Math.max(0, event.capacity - registeredCount);
  const isFull = remainingSeats === 0;
  const isClosed = status === 'past' || status === 'live';

  let disabledReason = '';
  if (status === 'past') {
    disabledReason = 'This event has already ended. Registration is closed.';
  } else if (status === 'live') {
    disabledReason = 'This event is already in progress. Registration is closed.';
  } else if (isFull) {
    disabledReason = 'All seats for this event have been filled.';
  }

  return (
    <div className="register-page">
      <Link to={`/events/${event.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Event Details</span>
      </Link>

      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Event Registration</h1>
            <p className="page-subtitle">
              Complete the form below to reserve your seat. Duplicate emails or
              roll numbers for the same event are automatically blocked.
            </p>
          </div>
        </div>

        {/* Allow selecting an event when navigating directly to /register */}
        {!id && sortedEvents.length > 1 && (
          <div className="form-group event-picker-box">
            <label htmlFor="selectEvent">Select Event</label>
            <select
              id="selectEvent"
              value={activeEventId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                navigate(`/register/${e.target.value}`, { replace: true });
              }}
            >
              {sortedEvents.map((evt) => {
                const evtClosed = getEventStatus(evt) !== 'upcoming';
                const evtLeft = Math.max(0, evt.capacity - getRegistrationCount(evt.id));
                return (
                  <option key={evt.id} value={evt.id}>
                    {evt.title} — {formatEventDate(evt.date)}{' '}
                    {evtClosed ? '(Closed)' : evtLeft === 0 ? '(Full)' : `(${evtLeft} left)`}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div className="register-summary-card">
          <div className="summary-top">
            <CategoryBadge category={event.category} size="sm" />
            <span className={`status-pill ${isClosed || isFull ? 'status-full' : 'status-upcoming'}`}>
              {isClosed ? 'Closed' : isFull ? 'Full' : `${remainingSeats} seats remaining`}
            </span>
          </div>
          <h2>{event.title}</h2>
          <div className="summary-meta-grid">
            <span>
              <Calendar size={15} aria-hidden="true" />
              {formatEventDate(event.date)}
            </span>
            <span>
              <Clock size={15} aria-hidden="true" />
              {event.time || 'TBD'}
            </span>
            <span>
              <MapPin size={15} aria-hidden="true" />
              {event.venue}
            </span>
            <span>
              <Users size={15} aria-hidden="true" />
              {registeredCount} / {event.capacity} registered
            </span>
          </div>
        </div>

        <RegistrationForm
          key={event.id}
          event={event}
          disabled={isClosed || isFull}
          disabledReason={disabledReason}
        />
      </div>
    </div>
  );
}

export default Register;
