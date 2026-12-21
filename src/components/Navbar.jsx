import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bookmark,
  CalendarDays,
  Compass,
  Home,
  LayoutDashboard,
  Menu,
  TicketCheck,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { validBookmarkedCount, registrations } = useAppData();
  const location = useLocation();

  // Close mobile menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const isSavedView =
    location.pathname === '/events' &&
    new URLSearchParams(location.search).get('saved') === 'true';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="CampusPulse Home">
          <span className="brand-icon-wrap">
            <CalendarDays size={20} aria-hidden="true" />
          </span>
          <span className="brand-text">
            <strong>CampusPulse</strong>
            <small>Event Hub</small>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav
          id="primary-nav"
          className={`navbar-links ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Home size={16} aria-hidden="true" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) =>
              `nav-link ${isActive && !isSavedView ? 'active' : ''}`
            }
          >
            <Compass size={16} aria-hidden="true" />
            <span>Browse Events</span>
          </NavLink>

          <Link
            to="/events?saved=true"
            className={`nav-link ${isSavedView ? 'active' : ''}`}
          >
            <Bookmark size={16} aria-hidden="true" />
            <span>Saved</span>
            {validBookmarkedCount > 0 && (
              <span className="nav-badge" aria-label={`${validBookmarkedCount} saved events`}>
                {validBookmarkedCount}
              </span>
            )}
          </Link>

          <NavLink
            to="/my-registrations"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <TicketCheck size={16} aria-hidden="true" />
            <span>My Registrations</span>
            {registrations.length > 0 && (
              <span className="nav-badge nav-badge-muted">
                {registrations.length}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/organizer"
            className={({ isActive }) =>
              `nav-link nav-link-cta ${isActive ? 'active' : ''}`
            }
          >
            <LayoutDashboard size={16} aria-hidden="true" />
            <span>Organizer</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
