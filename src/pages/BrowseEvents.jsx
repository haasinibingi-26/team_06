import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Bookmark,
  CalendarClock,
  Filter,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import EventList from '../components/EventList';
import { useAppData } from '../context/AppDataContext';
import { EVENT_CATEGORIES } from '../data/events';
import {
  compareByTitle,
  compareLatestDate,
  compareNearestUpcoming,
  isEventStartedOrPast,
  isEventUpcoming,
} from '../utils/dateUtils';

const VALID_STATUS_VALUES = ['all', 'upcoming', 'past'];
const VALID_SORT_VALUES = ['nearest', 'latest', 'title'];

function BrowseEvents() {
  const { events, isBookmarked, validBookmarkedCount } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();

  // Single source of truth: derive all filter state directly from URL search params
  const searchTerm = searchParams.get('q') || '';
  const rawCategory = searchParams.get('category');
  const selectedCategory =
    rawCategory && EVENT_CATEGORIES.includes(rawCategory) ? rawCategory : 'All';
  const rawStatus = searchParams.get('status');
  const statusFilter =
    rawStatus && VALID_STATUS_VALUES.includes(rawStatus) ? rawStatus : 'all';
  const savedOnly = searchParams.get('saved') === 'true';
  const rawSort = searchParams.get('sort');
  const sortBy =
    rawSort && VALID_SORT_VALUES.includes(rawSort) ? rawSort : 'nearest';

  const updateQueryParams = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (
              value === undefined ||
              value === null ||
              value === '' ||
              value === 'All' ||
              value === 'all' ||
              value === false ||
              value === 'nearest'
            ) {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleSearchChange = (value) => {
    updateQueryParams({ q: value });
  };

  const handleCategoryChange = (value) => {
    updateQueryParams({ category: value });
  };

  const handleStatusChange = (value) => {
    updateQueryParams({ status: value });
  };

  const handleSavedToggle = () => {
    updateQueryParams({ saved: !savedOnly });
  };

  const handleSortChange = (value) => {
    updateQueryParams({ sort: value });
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedCategory !== 'All' ||
    statusFilter !== 'all' ||
    savedOnly ||
    sortBy !== 'nearest';

  const displayedEvents = useMemo(() => {
    const now = Date.now();
    const query = searchTerm.trim().toLowerCase();

    const filtered = events.filter((event) => {
      // Search across title, description, venue, and organizer
      if (query) {
        const matchesTitle = (event.title || '').toLowerCase().includes(query);
        const matchesDescription = (event.description || '').toLowerCase().includes(query);
        const matchesVenue = (event.venue || '').toLowerCase().includes(query);
        const matchesOrganizer = (event.organizer || '').toLowerCase().includes(query);
        if (!matchesTitle && !matchesDescription && !matchesVenue && !matchesOrganizer) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'All' && event.category !== selectedCategory) {
        return false;
      }

      // Time status filter
      if (statusFilter === 'upcoming' && !isEventUpcoming(event, now)) {
        return false;
      }
      if (statusFilter === 'past' && !isEventStartedOrPast(event, now)) {
        return false;
      }

      // Bookmarked filter
      if (savedOnly && !isBookmarked(event.id)) {
        return false;
      }

      return true;
    });

    // Sort results
    const sorted = [...filtered];
    if (sortBy === 'latest') {
      sorted.sort(compareLatestDate);
    } else if (sortBy === 'title') {
      sorted.sort(compareByTitle);
    } else {
      sorted.sort((a, b) => compareNearestUpcoming(a, b, now));
    }

    return sorted;
  }, [events, searchTerm, selectedCategory, statusFilter, savedOnly, sortBy, isBookmarked]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>{savedOnly ? 'Saved Events' : 'Browse Events'}</h1>
          <p className="page-subtitle">
            {savedOnly
              ? 'Events you have bookmarked are saved right in your browser.'
              : 'Search, filter, sort, and bookmark campus events across all departments.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSavedToggle}
          className={`saved-toggle-pill ${savedOnly ? 'is-active' : ''}`}
          aria-pressed={savedOnly}
        >
          <Bookmark size={16} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
          <span>Saved Events</span>
          <span className="pill-count">{validBookmarkedCount}</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <section className="filter-panel" aria-label="Event filters">
        <div className="filter-row-main">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by title, description, venue, or organizer..."
              aria-label="Search events"
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search query"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-select-wrap">
            <Filter size={15} aria-hidden="true" />
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-select-wrap">
            <CalendarClock size={15} aria-hidden="true" />
            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Filter by event timing"
            >
              <option value="all">All Dates</option>
              <option value="upcoming">Upcoming Only</option>
              <option value="past">Past / Started</option>
            </select>
          </div>

          <div className="filter-select-wrap">
            <ArrowUpDown size={15} aria-hidden="true" />
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              aria-label="Sort events"
            >
              <option value="nearest">Nearest Upcoming</option>
              <option value="latest">Latest Date</option>
              <option value="title">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Status Quick Tabs + Results Count */}
        <div className="filter-row-meta">
          <div className="status-segmented" role="group" aria-label="Quick timing filter">
            {[
              { id: 'all', label: 'All' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'past', label: 'Past' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`segment-btn ${statusFilter === tab.id ? 'active' : ''}`}
                onClick={() => handleStatusChange(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="filter-results-bar">
            <span className="results-count" role="status" aria-live="polite">
              Showing <strong>{displayedEvents.length}</strong> of{' '}
              <strong>{events.length}</strong>{' '}
              {events.length === 1 ? 'event' : 'events'}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn-clear-filters"
                onClick={handleClearFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <EventList
        events={displayedEvents}
        emptyTitle={
          savedOnly
            ? 'No saved events match'
            : 'No events match your filters'
        }
        emptyDescription={
          savedOnly && validBookmarkedCount === 0
            ? 'Tap the bookmark icon on any event card to save it here for quick access later.'
            : 'Try widening your search keywords, changing the category, or clearing your active filters.'
        }
        emptyAction={
          hasActiveFilters ? (
            <button
              type="button"
              className="btn-primary"
              onClick={handleClearFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear All Filters</span>
            </button>
          ) : null
        }
      />
    </div>
  );
}

export default BrowseEvents;
