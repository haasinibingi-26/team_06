import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  Search,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { useAppData } from '../context/AppDataContext';
import { formatEventDate, formatTimestamp } from '../utils/dateUtils';

function MyRegistrations() {
  const { registrations, cancelRegistration } = useAppData();
  const [expandedId, setExpandedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const filteredRegistrations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return registrations;
    return registrations.filter((reg) => {
      return (
        (reg.eventTitle || '').toLowerCase().includes(query) ||
        (reg.studentName || '').toLowerCase().includes(query) ||
        (reg.rollNumber || '').toLowerCase().includes(query) ||
        (reg.email || '').toLowerCase().includes(query) ||
        (reg.id || '').toLowerCase().includes(query)
      );
    });
  }, [registrations, searchQuery]);

  const handleConfirmCancel = () => {
    if (!pendingDelete) return;
    cancelRegistration(pendingDelete.id);
    if (expandedId === pendingDelete.id) {
      setExpandedId(null);
    }
    setPendingDelete(null);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Registrations</h1>
          <p className="page-subtitle">
            View your confirmed campus event tickets, registration details, and
            submission timestamps.
          </p>
        </div>

        <Link to="/events" className="btn-primary">
          <Ticket size={16} aria-hidden="true" />
          <span>Register for Another Event</span>
        </Link>
      </div>

      {registrations.length > 0 && (
        <div className="registrations-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by event, student name, roll number, or ID..."
              aria-label="Search registrations"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <span className="results-count">
            <strong>{filteredRegistrations.length}</strong>{' '}
            {filteredRegistrations.length === 1 ? 'registration' : 'registrations'}
          </span>
        </div>
      )}

      {registrations.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No registrations yet"
          description="You haven't registered for any campus events yet. Browse upcoming events to reserve your seat."
          action={
            <Link to="/events" className="btn-primary">
              Browse Upcoming Events
            </Link>
          }
        />
      ) : filteredRegistrations.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching registrations"
          description="No registration records match your search query."
          action={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSearchQuery('')}
            >
              Clear Search
            </button>
          }
        />
      ) : (
        <div className="registrations-list">
          {filteredRegistrations.map((reg) => {
            const isExpanded = expandedId === reg.id;
            return (
              <article key={reg.id} className="registration-card">
                <div className="registration-card-main">
                  <div className="registration-card-info">
                    <div className="registration-card-top">
                      <span className="status-pill status-upcoming">{reg.status}</span>
                      <span className="reg-id-chip">{reg.id}</span>
                    </div>

                    <h3>{reg.eventTitle}</h3>

                    <div className="registration-meta">
                      <span>
                        <Calendar size={14} aria-hidden="true" />
                        {formatEventDate(reg.eventDate)}
                        {reg.eventTime ? ` · ${reg.eventTime}` : ''}
                      </span>
                      <span>
                        <MapPin size={14} aria-hidden="true" />
                        {reg.eventVenue}
                      </span>
                    </div>

                    <p className="registration-student-line">
                      Registered as <strong>{reg.studentName}</strong> ({reg.rollNumber})
                    </p>
                  </div>

                  <div className="registration-actions">
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => setExpandedId(isExpanded ? null : reg.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp size={15} aria-hidden="true" />
                          <span>Hide Details</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown size={15} aria-hidden="true" />
                          <span>View Details</span>
                        </>
                      )}
                    </button>

                    <Link to={`/events/${reg.eventId}`} className="btn-ghost btn-sm">
                      <ExternalLink size={14} aria-hidden="true" />
                      <span>Event</span>
                    </Link>

                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => setPendingDelete(reg)}
                      title="Cancel registration"
                      aria-label={`Cancel registration for ${reg.eventTitle}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="registration-details-panel">
                    <div className="receipt-grid">
                      <div>
                        <span className="receipt-label">Registration ID</span>
                        <strong className="receipt-code">{reg.id}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Student Name</span>
                        <strong>{reg.studentName}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Email Address</span>
                        <strong>{reg.email}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Roll Number</span>
                        <strong>{reg.rollNumber}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Department</span>
                        <strong>{reg.department}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Year of Study</span>
                        <strong>{reg.yearOfStudy}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Submitted On</span>
                        <strong>{formatTimestamp(reg.registeredAt)}</strong>
                      </div>
                      <div>
                        <span className="receipt-label">Status</span>
                        <strong>{reg.status}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Cancel Registration?"
        message={
          pendingDelete
            ? `Are you sure you want to cancel ${pendingDelete.studentName}'s registration for "${pendingDelete.eventTitle}"? This will free up the seat immediately.`
            : ''
        }
        confirmLabel="Cancel Registration"
        cancelLabel="Keep Ticket"
        onConfirm={handleConfirmCancel}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default MyRegistrations;
