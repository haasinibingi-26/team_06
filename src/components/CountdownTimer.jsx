import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, AlertCircle, Radio } from 'lucide-react';
import {
  getCountdownParts,
  getEventStatus,
  isEventToday,
  padTwo,
  parseEventStartDate,
} from '../utils/dateUtils';

/**
 * Live ticking countdown timer for upcoming campus events.
 * Updates every second, cleans up its interval on unmount/expiry,
 * and gracefully handles invalid dates and started/past events.
 */
function CountdownTimer({ event, variant = 'compact', onExpire }) {
  const startDate = useMemo(() => parseEventStartDate(event), [event]);
  const targetMs = startDate ? startDate.getTime() : null;
  const [now, setNow] = useState(() => Date.now());
  const expiredNotifiedRef = useRef(false);

  useEffect(() => {
    expiredNotifiedRef.current = false;
    setNow(Date.now());
  }, [targetMs]);

  useEffect(() => {
    if (targetMs === null) return undefined;

    const currentNow = Date.now();
    if (targetMs <= currentNow) {
      if (!expiredNotifiedRef.current && onExpire) {
        expiredNotifiedRef.current = true;
        onExpire();
      }
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const tickNow = Date.now();
      setNow(tickNow);
      if (tickNow >= targetMs) {
        window.clearInterval(intervalId);
        if (!expiredNotifiedRef.current && onExpire) {
          expiredNotifiedRef.current = true;
          onExpire();
        }
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetMs, onExpire]);

  const status = getEventStatus(event, now);

  if (status === 'invalid') {
    return variant === 'full' ? (
      <div className="countdown-invalid">
        <AlertCircle size={16} aria-hidden="true" />
        <span>Date unavailable</span>
      </div>
    ) : null;
  }

  if (status === 'past') {
    return null;
  }

  if (status === 'live') {
    return (
      <div className={`countdown-live countdown-live-${variant}`} role="status">
        <Radio size={variant === 'full' ? 16 : 13} className="pulse-icon" aria-hidden="true" />
        <span>Event in progress</span>
      </div>
    );
  }

  const parts = getCountdownParts(targetMs, now);
  if (!parts.isValid || parts.isExpired) {
    return null;
  }

  const happeningToday = isEventToday(event, now);

  if (variant === 'compact') {
    return (
      <div
        className={`countdown-compact ${happeningToday ? 'countdown-today' : ''}`}
        aria-label={`Starts in ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds`}
      >
        <Clock size={12} aria-hidden="true" />
        <span className="countdown-compact-label">
          {happeningToday ? 'Today ·' : 'Starts in'}
        </span>
        <span className="countdown-compact-values">
          {parts.days}d : {padTwo(parts.hours)}h : {padTwo(parts.minutes)}m : {padTwo(parts.seconds)}s
        </span>
      </div>
    );
  }

  const tiles = [
    { value: padTwo(parts.days), label: parts.days === 1 ? 'Day' : 'Days' },
    { value: padTwo(parts.hours), label: parts.hours === 1 ? 'Hour' : 'Hours' },
    { value: padTwo(parts.minutes), label: 'Mins' },
    { value: padTwo(parts.seconds), label: 'Secs' },
  ];

  return (
    <div
      className={`countdown-full ${variant === 'hero' ? 'countdown-hero' : ''} ${
        happeningToday ? 'countdown-full-today' : ''
      }`}
      role="timer"
      aria-live="off"
      aria-label={`Event starts in ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, and ${parts.seconds} seconds`}
    >
      <div className="countdown-full-header">
        <Clock size={15} aria-hidden="true" />
        <span>{happeningToday ? 'Happening Today — Starting Soon' : 'Countdown to Event Start'}</span>
      </div>
      <div className="countdown-grid">
        {tiles.map((tile) => (
          <div key={tile.label} className="countdown-tile">
            <span className="countdown-value">{tile.value}</span>
            <span className="countdown-unit">{tile.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CountdownTimer;
