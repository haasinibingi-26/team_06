import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BOOKMARKS_STORAGE_KEY,
  EVENTS_STORAGE_KEY,
  REGISTRATIONS_STORAGE_KEY,
  deleteEvent as storageDeleteEvent,
  getBookmarks,
  getEvents,
  getRegistrations,
  removeRegistration as storageRemoveRegistration,
  saveEvent as storageSaveEvent,
  saveRegistration as storageSaveRegistration,
  toggleBookmark as storageToggleBookmark,
} from '../services/storage';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [events, setEvents] = useState(() => getEvents());
  const [registrations, setRegistrations] = useState(() => getRegistrations());
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 3600);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  // Keep state synced across browser tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === EVENTS_STORAGE_KEY || e.key === null) {
        setEvents(getEvents());
      }
      if (e.key === REGISTRATIONS_STORAGE_KEY || e.key === null) {
        setRegistrations(getRegistrations());
      }
      if (e.key === BOOKMARKS_STORAGE_KEY || e.key === null) {
        setBookmarks(getBookmarks());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const createEvent = useCallback(
    (eventData) => {
      const result = storageSaveEvent(eventData);
      if (result.success) {
        setEvents(result.events);
        showToast(result.message, 'success');
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (eventId) => {
      const result = storageDeleteEvent(eventId);
      if (result.success) {
        setEvents(result.events);
        setBookmarks(getBookmarks());
        showToast(result.message, 'info');
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [showToast]
  );

  const createRegistration = useCallback(
    (registrationData) => {
      const result = storageSaveRegistration(registrationData);
      if (result.success) {
        setRegistrations(result.registrations);
        showToast(result.message, 'success');
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [showToast]
  );

  const cancelRegistration = useCallback(
    (registrationId) => {
      const result = storageRemoveRegistration(registrationId);
      if (result.success) {
        setRegistrations(result.registrations);
        showToast(result.message, 'info');
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [showToast]
  );

  const toggleBookmark = useCallback(
    (eventId, eventTitle) => {
      const result = storageToggleBookmark(eventId);
      if (result.success) {
        setBookmarks(result.bookmarks);
        const label = eventTitle ? `"${eventTitle}"` : 'Event';
        showToast(
          result.bookmarked
            ? `${label} added to Saved Events`
            : `${label} removed from Saved Events`,
          result.bookmarked ? 'success' : 'info'
        );
      } else {
        showToast(result.message, 'error');
      }
      return result;
    },
    [showToast]
  );

  const registrationCountByEvent = useMemo(() => {
    const counts = {};
    registrations.forEach((reg) => {
      counts[reg.eventId] = (counts[reg.eventId] || 0) + 1;
    });
    return counts;
  }, [registrations]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const getRegistrationCount = useCallback(
    (eventId) => registrationCountByEvent[eventId] || 0,
    [registrationCountByEvent]
  );

  const isBookmarked = useCallback(
    (eventId) => bookmarkSet.has(eventId),
    [bookmarkSet]
  );

  const validBookmarkedCount = useMemo(() => {
    const eventIds = new Set(events.map((e) => e.id));
    return bookmarks.filter((id) => eventIds.has(id)).length;
  }, [bookmarks, events]);

  const value = useMemo(
    () => ({
      events,
      registrations,
      bookmarks,
      validBookmarkedCount,
      createEvent,
      deleteEvent,
      createRegistration,
      cancelRegistration,
      toggleBookmark,
      getRegistrationCount,
      isBookmarked,
      showToast,
      dismissToast,
      toasts,
    }),
    [
      events,
      registrations,
      bookmarks,
      validBookmarkedCount,
      createEvent,
      deleteEvent,
      createRegistration,
      cancelRegistration,
      toggleBookmark,
      getRegistrationCount,
      isBookmarked,
      showToast,
      dismissToast,
      toasts,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside an AppDataProvider');
  }
  return ctx;
}
