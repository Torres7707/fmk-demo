import React from 'react';
import { STATUS_LABELS, TICKET_PRIORITY } from '../constants/tickets';

const PRIORITY_COLORS = {
  [TICKET_PRIORITY.URGENT]: '#d93025',
  [TICKET_PRIORITY.HIGH]: '#e8710a',
  [TICKET_PRIORITY.MEDIUM]: '#1a73e8',
  [TICKET_PRIORITY.LOW]: '#5f6368',
};

export default function StatusBadge(props) {
  const status = props.status || 'open';
  const priority = props.priority || TICKET_PRIORITY.MEDIUM;
  const overdue = Boolean(props.overdue);
  const label = STATUS_LABELS[status] || status || 'Unknown';

  const badgeClass =
    status === 'closed'
      ? 'badge badge-muted'
      : status === 'resolved'
        ? 'badge badge-success'
        : status === 'in_progress'
          ? 'badge badge-info'
          : 'badge badge-default';

  const priorityStyle = {
    borderLeft: `4px solid ${PRIORITY_COLORS[priority] || PRIORITY_COLORS[TICKET_PRIORITY.MEDIUM]}`,
  };

  const handleClick = () => {
    if (props.onSelect) {
      props.onSelect(status);
    }
  };

  return (
    <span className={badgeClass} style={priorityStyle} onClick={handleClick} role="status">
      {status === 'open' && <span className="pulse-dot" />}
      <span className="badge-label">{label}</span>
      {props.priority && (
        <small className="priority-tag">
          {priority === TICKET_PRIORITY.URGENT
            ? 'Urgent'
            : priority === TICKET_PRIORITY.HIGH
              ? 'High'
              : priority === TICKET_PRIORITY.MEDIUM
                ? 'Medium'
                : 'Low'}
        </small>
      )}
      {props.showHealth !== false && (
        <em className={overdue ? 'health overdue' : 'health ok'}>
          {overdue ? 'Overdue' : 'On Track'}
        </em>
      )}
      {props.onSelect && (
        <button type="button" className="badge-filter-btn" onClick={handleClick}>
          Filter
        </button>
      )}
    </span>
  );
}
