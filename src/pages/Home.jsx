import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  LayoutDashboard,
  MapPin,
  Sparkles,
  TicketCheck,
} from 'lucide-react';
import BookmarkButton from '../components/BookmarkButton';
import CategoryBadge from '../components/CategoryBadge';
import CountdownTimer from '../components/CountdownTimer';
import EventList from '../components/EventList';
import { useAppData } from '../context/AppDataContext';
import { EVENT_CATEGORIES } from '../data/events';
import { getCategoryStyle } from '../utils/categoryConfig';
import {
  compareNearestUpcoming,
  formatEventDate,
  isEventUpcoming,
} from '../utils/dateUtils';

function Home() {
  const { events, registrations, isBookmarked, validBookmarkedCount } = useAppData();
  const [, setTick] = useState(0);

  const handleSpotlightExpire = useCallback(() => {
    setTick((n) => n + 1);
  }, []);

  const upcomingEvents = useMemo(() => {
    const now = Date.now();
    return events
      .filter((event) => isEventUpcoming(event, now))
      .sort((a, b) => compareNearestUpcoming(a, b, now));
  }, [events]);

  const spotlightEvent = upcomingEvents[0] || null;
  const featuredUpcoming = upcomingEvents.slice(0, 3);

  const savedEvents = useMemo(
    () =>
      events
        .filter((event) => isBookmarked(event.id))
        .sort((a, b) => compareNearestUpcoming(a, b)),
    [events, isBookmarked]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    events.forEach((event) => {
      counts[event.category] = (counts[event.category] || 0) + 1;
    });
    return counts;
  }, [events]);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-glow hero-glow-1" aria-hidden="true" />
        <div className="hero-glow hero-glow-2" aria-hidden="true" />

        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              <span>Your Campus, All In One Place</span>
            </span>
            <h1>Discover, Bookmark &amp; Join Campus Events</h1>
            <p className="hero-subtitle">
              Never miss a hackathon, symposium, workshop, cultural night, or
              championship again. Explore live countdowns, check real-time seat
              availability, and register in seconds.
            </p>

            <div className="hero-actions">
              <Link to="/events" className="btn-hero-primary">
                <span>Browse All Events</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/organizer" className="btn-hero-secondary">
                <LayoutDashboard size={17} aria-hidden="true" />
                <span>Organizer Dashboard</span>
              </Link>
            </div>

            <div className="hero-stats-row">
              <div className="hero-stat">
                <strong>{upcomingEvents.length}</strong>
                <span>Upcoming Events</span>
              </div>
              <div className="hero-stat-divider" aria-hidden="true" />
              <div className="hero-stat">
                <strong>{registrations.length}</strong>
                <span>Registrations</span>
              </div>
              <div className="hero-stat-divider" aria-hidden="true" />
              <div className="hero-stat">
                <strong>{validBookmarkedCount}</strong>
                <span>Saved Events</span>
              </div>
            </div>
          </div>

          {spotlightEvent && (
            <aside className="hero-spotlight" aria-label="Next upcoming event">
              <div className="spotlight-top">
                <span className="spotlight-label">Next Up</span>
                <BookmarkButton
                  eventId={spotlightEvent.id}
                  eventTitle={spotlightEvent.title}
                />
              </div>

              <CategoryBadge category={spotlightEvent.category} size="sm" />
              <h2 className="spotlight-title">{spotlightEvent.title}</h2>

              <div className="spotlight-meta">
                <span>
                  <Calendar size={14} aria-hidden="true" />
                  {formatEventDate(spotlightEvent.date)} · {spotlightEvent.time}
                </span>
                <span>
                  <MapPin size={14} aria-hidden="true" />
                  {spotlightEvent.venue}
                </span>
              </div>

              <CountdownTimer
                event={spotlightEvent}
                variant="hero"
                onExpire={handleSpotlightExpire}
              />

              <div className="spotlight-actions">
                <Link
                  to={`/register/${spotlightEvent.id}`}
                  className="btn-primary btn-sm btn-flex"
                >
                  <TicketCheck size={15} aria-hidden="true" />
                  <span>Quick Register</span>
                </Link>
                <Link
                  to={`/events/${spotlightEvent.id}`}
                  className="btn-secondary btn-sm btn-flex"
                >
                  <span>Details</span>
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="content-section">
        <div className="section-header">
          <div>
            <h2>Explore by Category</h2>
            <p className="section-subtitle">
              Pick an interest to jump straight to filtered events.
            </p>
          </div>
          <Link to="/events" className="section-link">
            <span>All Categories</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="category-grid">
          {EVENT_CATEGORIES.map((category) => {
            const style = getCategoryStyle(category);
            const Icon = style.icon;
            const count = categoryCounts[category] || 0;
            return (
              <Link
                key={category}
                to={`/events?category=${encodeURIComponent(category)}`}
                className="category-card"
              >
                <span
                  className="category-card-icon"
                  style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    borderColor: style.border,
                  }}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="category-card-info">
                  <strong>{category}</strong>
                  <span>
                    {count} {count === 1 ? 'event' : 'events'}
                  </span>
                </div>
                <ArrowRight size={15} className="category-card-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="content-section">
        <div className="section-header">
          <div>
            <h2>Upcoming Events</h2>
            <p className="section-subtitle">
              Soonest events with live countdown timers and open registration.
            </p>
          </div>
          <Link to="/events?status=upcoming" className="section-link">
            <span>View all upcoming</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <EventList
          events={featuredUpcoming}
          emptyTitle="No upcoming events right now"
          emptyDescription="Check back soon or publish a new campus event from the Organizer Dashboard."
          emptyAction={
            <Link to="/organizer" className="btn-primary">
              Create Event
            </Link>
          }
        />
      </section>

      {/* Saved Events Preview */}
      {savedEvents.length > 0 && (
        <section className="content-section saved-preview-section">
          <div className="section-header">
            <div>
              <h2 className="heading-with-icon">
                <Bookmark size={20} className="text-primary" aria-hidden="true" />
                <span>Your Saved Events</span>
              </h2>
              <p className="section-subtitle">
                Quick access to events you bookmarked for later.
              </p>
            </div>
            <Link to="/events?saved=true" className="section-link">
              <span>View all saved ({savedEvents.length})</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <EventList events={savedEvents.slice(0, 3)} />
        </section>
      )}
    </div>
  );
}

export default Home;
