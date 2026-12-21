import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>CampusPulse</strong>
            <p>Campus Event Management System</p>
          </div>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/events">Browse Events</Link>
          <Link to="/events?saved=true">Saved Events</Link>
          <Link to="/my-registrations">My Registrations</Link>
          <Link to="/organizer">Organizer Dashboard</Link>
        </nav>

        <p className="footer-copy">
          © {year} CampusPulse · All data stored locally in your browser.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
