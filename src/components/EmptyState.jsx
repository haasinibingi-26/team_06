import { CalendarSearch } from 'lucide-react';

function EmptyState({
  icon: Icon = CalendarSearch,
  title = 'Nothing to show here',
  description = 'Try adjusting your filters or explore other events.',
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={28} aria-hidden="true" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export default EmptyState;
