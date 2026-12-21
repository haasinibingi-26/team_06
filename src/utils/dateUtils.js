/**
 * Date, time, and countdown utilities for Campus Event Management System.
 * Handles YYYY-MM-DD dates paired with flexible time strings (e.g. "10:00 AM - 04:00 PM",
 * "09:00 AM (24 Hours)", or 24-hour "14:30"). Gracefully handles invalid dates.
 */

const TIME_12H_REGEX = /(\d{1,2}):(\d{2})\s*(AM|PM)/i;
const TIME_24H_REGEX = /\b(\d{1,2}):(\d{2})\b/;
const DATE_ISO_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse a time string (e.g. "10:00 AM", "02:30 PM", "14:30") into { hours, minutes }.
 * Returns null if the string cannot be parsed.
 */
export function parseTimePart(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();

  const match12 = trimmed.match(TIME_12H_REGEX);
  if (match12) {
    let hours = Number(match12[1]);
    const minutes = Number(match12[2]);
    const meridiem = match12[3].toUpperCase();
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;
    if (meridiem === 'PM' && hours !== 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  }

  const match24 = trimmed.match(TIME_24H_REGEX);
  if (match24) {
    const hours = Number(match24[1]);
    const minutes = Number(match24[2]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return { hours, minutes };
  }

  return null;
}

/**
 * Parse a YYYY-MM-DD date string strictly in local timezone.
 * Returns { year, month, day } or null if invalid.
 */
export function parseISODate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.trim().match(DATE_ISO_REGEX);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  // Verify calendar date (e.g. reject 2026-02-31)
  const testDate = new Date(year, month - 1, day);
  if (
    testDate.getFullYear() !== year ||
    testDate.getMonth() !== month - 1 ||
    testDate.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Parse an event's start Date object using event.date and event.startTime / event.time.
 * Returns null if the date is missing or invalid.
 */
export function parseEventStartDate(event) {
  if (!event || !event.date) return null;
  const dateParts = parseISODate(event.date);
  if (!dateParts) return null;

  // Prefer explicit startTime; otherwise take first portion of `time` range
  let timeCandidate = event.startTime || '';
  if (!timeCandidate && typeof event.time === 'string') {
    timeCandidate = event.time.split('-')[0].split('(')[0].trim();
  }

  const parsedTime = parseTimePart(timeCandidate);
  const hours = parsedTime ? parsedTime.hours : 9;
  const minutes = parsedTime ? parsedTime.minutes : 0;

  const startDate = new Date(
    dateParts.year,
    dateParts.month - 1,
    dateParts.day,
    hours,
    minutes,
    0,
    0
  );

  return Number.isNaN(startDate.getTime()) ? null : startDate;
}

/**
 * Parse an event's end Date object if available in event.endTime or time range.
 * Falls back to startDate + 2 hours when start date is valid.
 */
export function parseEventEndDate(event) {
  const startDate = parseEventStartDate(event);
  if (!startDate) return null;

  const dateParts = parseISODate(event.date);
  let endTimeCandidate = event.endTime || '';
  if (!endTimeCandidate && typeof event.time === 'string' && event.time.includes('-')) {
    const parts = event.time.split('-');
    endTimeCandidate = parts[1]?.trim() || '';
  }

  const parsedEnd = parseTimePart(endTimeCandidate);
  if (parsedEnd && dateParts) {
    const endDate = new Date(
      dateParts.year,
      dateParts.month - 1,
      dateParts.day,
      parsedEnd.hours,
      parsedEnd.minutes,
      0,
      0
    );
    if (endDate.getTime() > startDate.getTime()) {
      return endDate;
    }
  }

  // Handle "(24 Hours)" duration hints
  if (typeof event.time === 'string' && /24\s*hours?/i.test(event.time)) {
    return new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
  }

  // Default 2-hour duration window
  return new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
}

/**
 * Get the lifecycle status of an event relative to `now` (timestamp ms).
 * - 'invalid': event date cannot be parsed
 * - 'upcoming': event start time is strictly in the future
 * - 'live': event has started and has not yet reached end time
 * - 'past': event has ended
 */
export function getEventStatus(event, now = Date.now()) {
  const startDate = parseEventStartDate(event);
  if (!startDate) return 'invalid';

  const startMs = startDate.getTime();
  if (startMs > now) return 'upcoming';

  const endDate = parseEventEndDate(event);
  if (endDate && now < endDate.getTime()) return 'live';

  return 'past';
}

export function isEventUpcoming(event, now = Date.now()) {
  return getEventStatus(event, now) === 'upcoming';
}

/**
 * True for events that have already started (either live or ended).
 * Ensures started/past events are never grouped with upcoming events.
 */
export function isEventStartedOrPast(event, now = Date.now()) {
  const status = getEventStatus(event, now);
  return status === 'live' || status === 'past';
}

export function isEventToday(event, now = Date.now()) {
  const startDate = parseEventStartDate(event);
  if (!startDate) return false;
  const current = new Date(now);
  return (
    startDate.getFullYear() === current.getFullYear() &&
    startDate.getMonth() === current.getMonth() &&
    startDate.getDate() === current.getDate()
  );
}

/**
 * Compute countdown components from target timestamp ms to `now`.
 */
export function getCountdownParts(targetMs, now = Date.now()) {
  if (typeof targetMs !== 'number' || Number.isNaN(targetMs)) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
      isValid: false,
    };
  }

  const diff = targetMs - now;
  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
      isValid: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isExpired: false,
    isValid: true,
  };
}

/**
 * Format YYYY-MM-DD into a human-friendly string, e.g. "Mon, Dec 21, 2026".
 */
export function formatEventDate(dateStr, options = {}) {
  const parsed = parseISODate(dateStr);
  if (!parsed) return 'Invalid date';
  const dateObj = new Date(parsed.year, parsed.month - 1, parsed.day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: options.includeWeekday === false ? undefined : 'short',
    month: options.month || 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format a Date or ISO timestamp into a readable submission date/time.
 */
export function formatTimestamp(value) {
  if (!value) return 'N/A';
  // If plain YYYY-MM-DD, format locally without UTC offset shift
  if (parseISODate(value)) {
    return formatEventDate(value, { includeWeekday: false, month: 'long' });
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Format 24-hour "HH:mm" string to 12-hour "hh:mm AM/PM".
 */
export function format24To12Hour(time24) {
  const parsed = parseTimePart(time24);
  if (!parsed) return time24;
  const period = parsed.hours >= 12 ? 'PM' : 'AM';
  const hour12 = parsed.hours % 12 || 12;
  const minuteStr = String(parsed.minutes).padStart(2, '0');
  return `${String(hour12).padStart(2, '0')}:${minuteStr} ${period}`;
}

/**
 * Returns local today's date as YYYY-MM-DD for date input min attributes.
 */
export function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Build a YYYY-MM-DD string offset by `daysOffset` from today.
 */
export function getOffsetDateISO(daysOffset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Sort comparator for "nearest upcoming date":
 * Upcoming events appear first (soonest start time first),
 * followed by live/in-progress events, followed by past events (most recent first),
 * and finally invalid dates.
 */
export function compareNearestUpcoming(a, b, now = Date.now()) {
  const statusRank = { upcoming: 0, live: 1, past: 2, invalid: 3 };
  const statusA = getEventStatus(a, now);
  const statusB = getEventStatus(b, now);

  if (statusRank[statusA] !== statusRank[statusB]) {
    return statusRank[statusA] - statusRank[statusB];
  }

  const startA = parseEventStartDate(a)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const startB = parseEventStartDate(b)?.getTime() ?? Number.MAX_SAFE_INTEGER;

  if (statusA === 'past') {
    return startB - startA; // Most recent past event first
  }
  return startA - startB;
}

/**
 * Sort comparator for "latest date" (newest event date first).
 */
export function compareLatestDate(a, b) {
  const startA = parseEventStartDate(a)?.getTime() ?? -1;
  const startB = parseEventStartDate(b)?.getTime() ?? -1;
  return startB - startA;
}

/**
 * Sort comparator for alphabetical event title (A–Z).
 */
export function compareByTitle(a, b) {
  return (a.title || '').localeCompare(b.title || '', undefined, {
    sensitivity: 'base',
  });
}

export function padTwo(num) {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}
