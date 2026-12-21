import EventCard from './EventCard';
import EmptyState from './EmptyState';

function EventList({
  events,
  emptyTitle = 'No events found',
  emptyDescription = 'There are no events matching your current selection.',
  emptyAction = null,
}) {
  if (!events || events.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="event-list">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export default EventList;
