import { sampleEvents, sampleRegistrations } from '../data/events';
import { isEventStartedOrPast } from '../utils/dateUtils';

export const EVENTS_STORAGE_KEY = 'campus_events_data';
export const REGISTRATIONS_STORAGE_KEY = 'campus_registrations_data';
export const BOOKMARKS_STORAGE_KEY = 'campus_bookmarks_data';

function safeReadStorage(key, fallbackValue) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { value: fallbackValue, exists: false, error: null };
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { value: fallbackValue, exists: false, error: null };
    }
    const parsed = JSON.parse(raw);
    return { value: parsed, exists: true, error: null };
  } catch (error) {
    console.error(`Failed to read "${key}" from localStorage:`, error);
    return { value: fallbackValue, exists: false, error };
  }
}

function safeWriteStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { success: false, error: new Error('LocalStorage is unavailable in this browser.') };
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return { success: true, error: null };
  } catch (error) {
    console.error(`Failed to write "${key}" to localStorage:`, error);
    return { success: false, error };
  }
}

function generateId(prefix) {
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomPart}`;
}

/**
 * Retrieve events list from localStorage, seeding with sampleEvents on first load.
 */
export function getEvents() {
  const { value, exists, error } = safeReadStorage(EVENTS_STORAGE_KEY, null);
  if (exists && Array.isArray(value)) {
    return value;
  }
  if (!error) {
    safeWriteStorage(EVENTS_STORAGE_KEY, sampleEvents);
  }
  return [...sampleEvents];
}

/**
 * Retrieve a single event by ID from persisted events.
 */
export function getEventById(eventId) {
  if (!eventId) return null;
  const events = getEvents();
  return events.find((event) => event.id === eventId) || null;
}

/**
 * Save a newly created event from the Organizer Dashboard.
 */
export function saveEvent(newEventData) {
  if (!newEventData || !newEventData.title?.trim()) {
    return {
      success: false,
      message: 'Event title is required.',
    };
  }

  const events = getEvents();
  const capacityNum = Number(newEventData.capacity);

  if (!Number.isInteger(capacityNum) || capacityNum < 1) {
    return {
      success: false,
      message: 'Capacity must be a positive whole number.',
    };
  }

  const createdEvent = {
    id: generateId('evt'),
    title: newEventData.title.trim(),
    description: (newEventData.description || '').trim(),
    category: newEventData.category,
    date: newEventData.date,
    startTime: newEventData.startTime || '',
    endTime: newEventData.endTime || '',
    time: (newEventData.time || '').trim(),
    venue: (newEventData.venue || '').trim(),
    organizer: (newEventData.organizer || '').trim(),
    capacity: capacityNum,
    createdAt: new Date().toISOString(),
  };

  const updatedEvents = [createdEvent, ...events];
  const writeResult = safeWriteStorage(EVENTS_STORAGE_KEY, updatedEvents);

  if (!writeResult.success) {
    return {
      success: false,
      message: 'Could not save event to browser storage. Please check storage permissions or available space.',
    };
  }

  return {
    success: true,
    event: createdEvent,
    events: updatedEvents,
    message: `"${createdEvent.title}" has been published successfully!`,
  };
}

/**
 * Delete an event by ID from localStorage (also removes orphaned bookmarks).
 */
export function deleteEvent(eventId) {
  const events = getEvents();
  const target = events.find((evt) => evt.id === eventId);
  if (!target) {
    return { success: false, message: 'Event not found.' };
  }

  const updatedEvents = events.filter((evt) => evt.id !== eventId);
  const writeResult = safeWriteStorage(EVENTS_STORAGE_KEY, updatedEvents);
  if (!writeResult.success) {
    return { success: false, message: 'Failed to update storage while deleting event.' };
  }

  // Clean up matching bookmark if present
  const bookmarks = getBookmarks();
  if (bookmarks.includes(eventId)) {
    safeWriteStorage(
      BOOKMARKS_STORAGE_KEY,
      bookmarks.filter((id) => id !== eventId)
    );
  }

  return {
    success: true,
    events: updatedEvents,
    message: `"${target.title}" has been removed.`,
  };
}

/**
 * Retrieve student registrations from localStorage, seeding on first load.
 */
export function getRegistrations() {
  const { value, exists, error } = safeReadStorage(REGISTRATIONS_STORAGE_KEY, null);
  if (exists && Array.isArray(value)) {
    return value;
  }
  if (!error) {
    safeWriteStorage(REGISTRATIONS_STORAGE_KEY, sampleRegistrations);
  }
  return [...sampleRegistrations];
}

/**
 * Check if a student has already registered for a given event (by email or roll number).
 */
export function isDuplicateRegistration(eventId, email, rollNumber) {
  const registrations = getRegistrations();
  const normalizedEmail = (email || '').trim().toLowerCase();
  const normalizedRoll = (rollNumber || '').trim().toUpperCase();

  return registrations.some((reg) => {
    if (reg.eventId !== eventId) return false;
    const sameEmail =
      normalizedEmail && (reg.email || '').trim().toLowerCase() === normalizedEmail;
    const sameRoll =
      normalizedRoll && (reg.rollNumber || '').trim().toUpperCase() === normalizedRoll;
    return Boolean(sameEmail || sameRoll);
  });
}

/**
 * Save a new student event registration with full integrity checks.
 */
export function saveRegistration(registrationData) {
  const event = getEventById(registrationData?.eventId);
  if (!event) {
    return {
      success: false,
      message: 'Selected event could not be found.',
    };
  }

  if (isEventStartedOrPast(event)) {
    return {
      success: false,
      message: 'Registration is closed because this event has already started or ended.',
    };
  }

  const currentCount = getEventRegistrationCount(event.id);
  if (currentCount >= event.capacity) {
    return {
      success: false,
      message: 'Sorry, this event has reached full capacity.',
    };
  }

  if (
    isDuplicateRegistration(
      event.id,
      registrationData.email,
      registrationData.rollNumber
    )
  ) {
    return {
      success: false,
      message:
        'A registration for this event already exists with the same email or roll number.',
    };
  }

  const registrations = getRegistrations();
  const newRegistration = {
    id: generateId('REG'),
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time,
    eventVenue: event.venue,
    eventCategory: event.category,
    studentName: registrationData.studentName.trim(),
    email: registrationData.email.trim().toLowerCase(),
    rollNumber: registrationData.rollNumber.trim().toUpperCase(),
    department: registrationData.department.trim(),
    yearOfStudy: registrationData.yearOfStudy,
    status: 'Confirmed',
    registeredAt: new Date().toISOString(),
  };

  const updatedRegistrations = [newRegistration, ...registrations];
  const writeResult = safeWriteStorage(REGISTRATIONS_STORAGE_KEY, updatedRegistrations);

  if (!writeResult.success) {
    return {
      success: false,
      message: 'Could not save registration to browser storage. Please try again.',
    };
  }

  return {
    success: true,
    registration: newRegistration,
    registrations: updatedRegistrations,
    message: `Successfully registered for "${event.title}"!`,
  };
}

/**
 * Remove/cancel a registration by ID.
 */
export function removeRegistration(registrationId) {
  const registrations = getRegistrations();
  const target = registrations.find((reg) => reg.id === registrationId);
  if (!target) {
    return { success: false, message: 'Registration record not found.' };
  }

  const updatedRegistrations = registrations.filter((reg) => reg.id !== registrationId);
  const writeResult = safeWriteStorage(REGISTRATIONS_STORAGE_KEY, updatedRegistrations);
  if (!writeResult.success) {
    return { success: false, message: 'Failed to update storage while cancelling registration.' };
  }

  return {
    success: true,
    registrations: updatedRegistrations,
    message: `Registration for "${target.eventTitle}" has been cancelled.`,
  };
}

/**
 * Count total persisted registrations for a specific event.
 */
export function getEventRegistrationCount(eventId) {
  const registrations = getRegistrations();
  return registrations.filter((reg) => reg.eventId === eventId).length;
}

/**
 * Retrieve bookmarked event IDs (deduplicated array of strings).
 */
export function getBookmarks() {
  const { value, exists } = safeReadStorage(BOOKMARKS_STORAGE_KEY, []);
  if (exists && Array.isArray(value)) {
    return Array.from(new Set(value.filter((id) => typeof id === 'string' && id.trim())));
  }
  return [];
}

/**
 * Check if a given event ID is currently bookmarked.
 */
export function isEventBookmarked(eventId) {
  if (!eventId) return false;
  return getBookmarks().includes(eventId);
}

/**
 * Add an event ID to bookmarks while preventing duplicates.
 */
export function addBookmark(eventId) {
  if (!eventId) return { success: false, bookmarks: getBookmarks(), message: 'Invalid event ID.' };
  const current = getBookmarks();
  if (current.includes(eventId)) {
    return { success: true, alreadySaved: true, bookmarks: current, message: 'Event is already bookmarked.' };
  }
  const updated = [eventId, ...current];
  const writeResult = safeWriteStorage(BOOKMARKS_STORAGE_KEY, updated);
  if (!writeResult.success) {
    return { success: false, bookmarks: current, message: 'Could not save bookmark to browser storage.' };
  }
  return { success: true, alreadySaved: false, bookmarks: updated, message: 'Event saved to bookmarks.' };
}

/**
 * Remove an event ID from bookmarks.
 */
export function removeBookmark(eventId) {
  const current = getBookmarks();
  const updated = current.filter((id) => id !== eventId);
  const writeResult = safeWriteStorage(BOOKMARKS_STORAGE_KEY, updated);
  if (!writeResult.success) {
    return { success: false, bookmarks: current, message: 'Could not remove bookmark from browser storage.' };
  }
  return { success: true, bookmarks: updated, message: 'Event removed from bookmarks.' };
}

/**
 * Toggle bookmark status for an event ID.
 */
export function toggleBookmark(eventId) {
  if (isEventBookmarked(eventId)) {
    const result = removeBookmark(eventId);
    return { ...result, bookmarked: !result.success };
  }
  const result = addBookmark(eventId);
  return { ...result, bookmarked: result.success };
}
