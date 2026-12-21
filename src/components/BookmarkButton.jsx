import { Bookmark } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

function BookmarkButton({ eventId, eventTitle, variant = 'icon', className = '' }) {
  const { isBookmarked, toggleBookmark } = useAppData();
  const saved = isBookmarked(eventId);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(eventId, eventTitle);
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`btn-bookmark ${saved ? 'is-saved' : ''} ${className}`}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${eventTitle || 'event'} from saved events` : `Bookmark ${eventTitle || 'event'}`}
      >
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        <span>{saved ? 'Bookmarked' : 'Save Event'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`bookmark-icon-btn ${saved ? 'is-saved' : ''} ${className}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${eventTitle || 'event'} from bookmarks` : `Bookmark ${eventTitle || 'event'}`}
      title={saved ? 'Remove bookmark' : 'Bookmark event'}
    >
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

export default BookmarkButton;
