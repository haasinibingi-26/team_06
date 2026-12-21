import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/EmptyState';

function NotFound() {
  return (
    <div className="page-container">
      <EmptyState
        icon={Compass}
        title="Page Not Found"
        description="The page you're looking for doesn't exist or may have moved."
        action={
          <div className="empty-btn-group">
            <Link to="/" className="btn-primary">
              Back to Home
            </Link>
            <Link to="/events" className="btn-secondary">
              Browse Events
            </Link>
          </div>
        }
      />
    </div>
  );
}

export default NotFound;
