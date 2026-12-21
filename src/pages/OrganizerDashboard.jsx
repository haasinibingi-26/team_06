import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import CategoryBadge from '../components/CategoryBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAppData } from '../context/AppDataContext';
import { EVENT_CATEGORIES } from '../data/events';
import {
  compareNearestUpcoming,
  format24To12Hour,
  formatEventDate,
  getEventStatus,
  getLocalTodayISO,
  isEventUpcoming,
  parseISODate,
} from '../utils/dateUtils';

const INITIAL_FORM = {
  title: '',
  description: '',
  category: EVENT_CATEGORIES[0],
  date: '',
  startTime: '10:00',
  endTime: '12:00',
  venue: '',
  organizer: '',
  capacity: '',
};

function OrganizerDashboard() {
  const {
    events,
    registrations,
    getRegistrationCount,
    createEvent,
    deleteEvent,
  } = useAppData();

  const [newEvent, setNewEvent] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [createdEvent, setCreatedEvent] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const todayISO = getLocalTodayISO();

  const stats = useMemo(() => {
    const now = Date.now();
    const upcomingCount = events.filter((evt) => isEventUpcoming(evt, now)).length;
    const totalCapacity = events.reduce(
      (sum, evt) => sum + (Number(evt.capacity) || 0),
      0
    );
    const totalRegs = registrations.length;
    const rawRate = totalCapacity > 0 ? Math.min(100, (totalRegs / totalCapacity) * 100) : 0;
    const fillRate =
      totalRegs === 0
        ? '0%'
        : rawRate < 1
        ? `${rawRate.toFixed(1)}%`
        : `${Math.round(rawRate)}%`;

    return {
      totalEvents: events.length,
      upcomingCount,
      totalRegs,
      totalCapacity,
      fillRate,
    };
  }, [events, registrations]);

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => compareNearestUpcoming(a, b)),
    [events]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
  };

  const validateForm = (data) => {
    const nextErrors = {};

    const title = data.title.trim();
    if (!title) {
      nextErrors.title = 'Event title is required.';
    } else if (title.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }

    const description = data.description.trim();
    if (!description) {
      nextErrors.description = 'Description is required.';
    } else if (description.length < 15) {
      nextErrors.description = 'Please write at least 15 characters describing the event.';
    }

    if (!data.category) {
      nextErrors.category = 'Please choose a category.';
    }

    if (!data.date) {
      nextErrors.date = 'Event date is required.';
    } else if (!parseISODate(data.date)) {
      nextErrors.date = 'Please select a valid calendar date.';
    } else if (data.date < todayISO) {
      nextErrors.date = 'Event date cannot be in the past.';
    }

    if (!data.startTime) {
      nextErrors.startTime = 'Start time is required.';
    }

    if (data.startTime && data.endTime && data.endTime <= data.startTime) {
      nextErrors.endTime = 'End time must be after start time.';
    }

    // If event is scheduled for today, ensure start time is still in the future
    if (data.date === todayISO && data.startTime) {
      const [h, m] = data.startTime.split(':').map(Number);
      const startDateTime = new Date();
      startDateTime.setHours(h, m, 0, 0);
      if (startDateTime.getTime() <= Date.now()) {
        nextErrors.startTime = 'For today, choose a start time later than right now.';
      }
    }

    if (!data.venue.trim()) {
      nextErrors.venue = 'Venue is required.';
    }

    if (!data.organizer.trim()) {
      nextErrors.organizer = 'Organizer name is required.';
    }

    const capRaw = String(data.capacity).trim();
    const capNum = Number(capRaw);
    if (!capRaw) {
      nextErrors.capacity = 'Capacity is required.';
    } else if (!Number.isInteger(capNum) || capNum < 1) {
      nextErrors.capacity = 'Capacity must be a whole number of at least 1.';
    } else if (capNum > 10000) {
      nextErrors.capacity = 'Capacity cannot exceed 10,000 seats.';
    }

    return nextErrors;
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    setFormError('');
    setCreatedEvent(null);

    const validationErrors = validateForm(newEvent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError('Please correct the highlighted fields before publishing.');
      return;
    }

    const displayTime = newEvent.endTime
      ? `${format24To12Hour(newEvent.startTime)} - ${format24To12Hour(newEvent.endTime)}`
      : format24To12Hour(newEvent.startTime);

    const result = createEvent({
      title: newEvent.title,
      description: newEvent.description,
      category: newEvent.category,
      date: newEvent.date,
      startTime: newEvent.startTime,
      endTime: newEvent.endTime,
      time: displayTime,
      venue: newEvent.venue,
      organizer: newEvent.organizer,
      capacity: Number(newEvent.capacity),
    });

    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setCreatedEvent(result.event);
    setNewEvent({ ...INITIAL_FORM, date: todayISO });
    setErrors({});
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    deleteEvent(pendingDelete.id);
    if (createdEvent?.id === pendingDelete.id) {
      setCreatedEvent(null);
    }
    setPendingDelete(null);
  };

  const scrollToCreateForm = () => {
    const el = document.getElementById('create-event-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="dashboard-page">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Organizer Dashboard</h1>
            <p className="page-subtitle">
              Track campus event registrations, monitor seat capacity, and
              publish new events live.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={scrollToCreateForm}
          >
            <Plus size={17} aria-hidden="true" />
            <span>Create New Event</span>
          </button>
        </div>

        {/* KPI Cards */}
        <section className="kpi-grid" aria-label="Dashboard statistics">
          <div className="kpi-card">
            <span className="kpi-icon kpi-indigo">
              <CalendarDays size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="kpi-label">Total Events</span>
              <p className="kpi-value">{stats.totalEvents}</p>
            </div>
          </div>

          <div className="kpi-card">
            <span className="kpi-icon kpi-emerald">
              <CalendarPlus size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="kpi-label">Upcoming Events</span>
              <p className="kpi-value">{stats.upcomingCount}</p>
            </div>
          </div>

          <div className="kpi-card">
            <span className="kpi-icon kpi-violet">
              <Users size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="kpi-label">Total Registrations</span>
              <p className="kpi-value">{stats.totalRegs}</p>
            </div>
          </div>

          <div className="kpi-card">
            <span className="kpi-icon kpi-amber">
              <TrendingUp size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="kpi-label">Seat Utilization</span>
              <p className="kpi-value">{stats.fillRate}</p>
              <span className="kpi-hint">
                {stats.totalRegs} of {stats.totalCapacity} seats
              </span>
            </div>
          </div>
        </section>

        {/* Event Registration Summary Table */}
        <section className="section-block">
          <div className="section-header">
            <div>
              <h2>Event-wise Registration Summary</h2>
              <p className="section-subtitle">
                Live counts synced automatically from browser storage.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date &amp; Status</th>
                  <th>Registrations</th>
                  <th>Seats Left</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedEvents.map((event) => {
                  const count = getRegistrationCount(event.id);
                  const remaining = Math.max(0, event.capacity - count);
                  const pct =
                    event.capacity > 0
                      ? Math.min(100, Math.round((count / event.capacity) * 100))
                      : 0;
                  const status = getEventStatus(event);

                  return (
                    <tr key={event.id}>
                      <td>
                        <Link to={`/events/${event.id}`} className="table-event-link">
                          {event.title}
                        </Link>
                        <div className="table-subtext">{event.venue}</div>
                      </td>
                      <td>
                        <CategoryBadge category={event.category} size="sm" />
                      </td>
                      <td>
                        <div>{formatEventDate(event.date)}</div>
                        <span
                          className={`status-pill status-pill-xs ${
                            status === 'upcoming'
                              ? 'status-upcoming'
                              : status === 'live'
                              ? 'status-live'
                              : 'status-past'
                          }`}
                        >
                          {status === 'upcoming'
                            ? 'Upcoming'
                            : status === 'live'
                            ? 'In Progress'
                            : 'Ended'}
                        </span>
                      </td>
                      <td>
                        <div className="table-progress-wrap">
                          <span>
                            <strong>{count}</strong> / {event.capacity}
                          </span>
                          <div className="seat-progress-track seat-progress-sm">
                            <div
                              className={`seat-progress-fill ${
                                remaining === 0 ? 'is-full' : pct >= 75 ? 'is-high' : ''
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={remaining === 0 ? 'text-danger fw-600' : ''}>
                          {remaining === 0 ? 'Full' : remaining}
                        </span>
                      </td>
                      <td className="col-actions">
                        <div className="table-actions">
                          <Link
                            to={`/events/${event.id}`}
                            className="btn-ghost btn-xs"
                            title="View event page"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            <span>View</span>
                          </Link>
                          <button
                            type="button"
                            className="btn-icon-danger btn-icon-sm"
                            onClick={() => setPendingDelete(event)}
                            title={`Delete ${event.title}`}
                            aria-label={`Delete ${event.title}`}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Create New Event Form */}
        <section id="create-event-section" className="section-block create-event-card">
          <div className="section-header">
            <div>
              <h2>Create New Event</h2>
              <p className="section-subtitle">
                Published events appear immediately on Home, Browse Events, and
                stay saved after refreshing.
              </p>
            </div>
          </div>

          {createdEvent && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} aria-hidden="true" />
              <div className="alert-body">
                <span>
                  <strong>{createdEvent.title}</strong> has been published and
                  saved!
                </span>
                <Link to={`/events/${createdEvent.id}`} className="alert-link">
                  View Event Page &rarr;
                </Link>
              </div>
            </div>
          )}

          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form className="styled-form" onSubmit={handleCreateEvent} noValidate>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="title">Event Title *</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  value={newEvent.title}
                  onChange={handleChange}
                  placeholder="e.g., Robotics & Drone Expo"
                  className={errors.title ? 'has-error' : ''}
                />
                {errors.title && <span className="field-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={newEvent.category}
                  onChange={handleChange}
                  className={errors.category ? 'has-error' : ''}
                >
                  {EVENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <span className="field-error">{errors.category}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                rows="3"
                value={newEvent.description}
                onChange={handleChange}
                placeholder="Share agenda highlights, speakers, eligibility, or what students should bring..."
                className={errors.description ? 'has-error' : ''}
              />
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="date">Event Date *</label>
                <input
                  id="date"
                  type="date"
                  name="date"
                  min={todayISO}
                  value={newEvent.date}
                  onChange={handleChange}
                  className={errors.date ? 'has-error' : ''}
                />
                {errors.date && <span className="field-error">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="startTime">Start Time *</label>
                <input
                  id="startTime"
                  type="time"
                  name="startTime"
                  value={newEvent.startTime}
                  onChange={handleChange}
                  className={errors.startTime ? 'has-error' : ''}
                />
                {errors.startTime && (
                  <span className="field-error">{errors.startTime}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="endTime">End Time</label>
                <input
                  id="endTime"
                  type="time"
                  name="endTime"
                  value={newEvent.endTime}
                  onChange={handleChange}
                  className={errors.endTime ? 'has-error' : ''}
                />
                {errors.endTime && (
                  <span className="field-error">{errors.endTime}</span>
                )}
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="venue">Venue *</label>
                <input
                  id="venue"
                  type="text"
                  name="venue"
                  value={newEvent.venue}
                  onChange={handleChange}
                  placeholder="e.g., Main Auditorium, Block B"
                  className={errors.venue ? 'has-error' : ''}
                />
                {errors.venue && <span className="field-error">{errors.venue}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="organizer">Organizer *</label>
                <input
                  id="organizer"
                  type="text"
                  name="organizer"
                  value={newEvent.organizer}
                  onChange={handleChange}
                  placeholder="Club or department name"
                  className={errors.organizer ? 'has-error' : ''}
                />
                {errors.organizer && (
                  <span className="field-error">{errors.organizer}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="capacity">Capacity (Seats) *</label>
                <input
                  id="capacity"
                  type="number"
                  name="capacity"
                  min="1"
                  max="10000"
                  step="1"
                  value={newEvent.capacity}
                  onChange={handleChange}
                  placeholder="e.g., 120"
                  className={errors.capacity ? 'has-error' : ''}
                />
                {errors.capacity && (
                  <span className="field-error">{errors.capacity}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary btn-lg">
                <CalendarPlus size={17} aria-hidden="true" />
                <span>Publish Event</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setNewEvent(INITIAL_FORM);
                  setErrors({});
                  setFormError('');
                }}
              >
                Reset Form
              </button>
            </div>
          </form>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Event?"
        message={
          pendingDelete
            ? `Are you sure you want to permanently remove "${pendingDelete.title}"? Existing registration records will stay in history.`
            : ''
        }
        confirmLabel="Delete Event"
        cancelLabel="Keep Event"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default OrganizerDashboard;
