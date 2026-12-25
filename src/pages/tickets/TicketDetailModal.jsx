import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import {
  loadTickets,
  removeTicket,
  saveTicketChanges,
} from '../../store/tickets/actions';
import { selectSelectedTicket } from '../../store/tickets/selectors';
import {
  canDeleteTicket,
  canEditTicket,
  canTransitionStatus,
  formatTicketTime,
  isTicketOverdue,
} from '../../utils/ticketUtils';

export function TicketDetailModal(props) {
  const { ticket, currentUser } = props;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (!ticket && props.ticketId) {
      loadTickets(props.dispatch, {});
    }
  }, [props.ticketId, ticket]);

  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title || '');
      setDescription(ticket.description || '');
    }
  }, [ticket]);

  if (!ticket) {
    return <div className="ticket-detail-empty">Select a ticket to view details.</div>;
  }

  const editable = canEditTicket(currentUser, ticket);

  const nextStatusLabel =
    ticket.status === 'open'
      ? 'Start Progress'
      : ticket.status === 'in_progress'
        ? 'Mark Resolved'
        : 'Reopen';

  const nextStatusValue =
    ticket.status === 'open'
      ? 'in_progress'
      : ticket.status === 'in_progress'
        ? 'resolved'
        : 'open';

  const handleSave = async () => {
    await saveTicketChanges(props.dispatch, ticket.id, { title, description });
  };

  const handleAdvanceStatus = async () => {
    if (canTransitionStatus(ticket.status, nextStatusValue)) {
      await saveTicketChanges(props.dispatch, ticket.id, { status: nextStatusValue });
    }
  };

  const handleCloseTicket = async () => {
    setConfirmCloseOpen(false);
    if (canTransitionStatus(ticket.status, 'closed')) {
      await saveTicketChanges(props.dispatch, ticket.id, { status: 'closed' });
    }
  };

  const handleDelete = async () => {
    setConfirmDeleteOpen(false);
    await removeTicket(props.dispatch, ticket.id);
  };

  return (
    <section className="ticket-detail-modal" aria-label="Ticket details">
      <header className="detail-header">
        <h2>{ticket.title || 'Untitled ticket'}</h2>
        <StatusBadge
          status={ticket.status}
          priority={ticket.priority}
          overdue={isTicketOverdue(ticket)}
          onSelect={undefined}
        />
      </header>

      <dl className="detail-meta">
        <dt>ID</dt>
        <dd>{ticket.id}</dd>
        <dt>Assignee</dt>
        <dd>{ticket.assignee || 'Unassigned'}</dd>
        <dt>Created</dt>
        <dd>{formatTicketTime(ticket.createdAt)}</dd>
        <dt>Due Date</dt>
        <dd>{formatTicketTime(ticket.dueDate) || '-'}</dd>
      </dl>

      {editable ? (
        <div className="detail-edit-form">
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
          />
          <button type="button" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      ) : (
        <p className="detail-description">{ticket.description || 'No description provided.'}</p>
      )}

      <div className="detail-actions">
        {editable && canTransitionStatus(ticket.status, nextStatusValue) && (
          <button type="button" onClick={handleAdvanceStatus}>
            {nextStatusLabel || 'Advance'}
          </button>
        )}
        {editable && ticket.status !== 'closed' && (
          <button type="button" onClick={() => setConfirmCloseOpen(true)}>
            Close Ticket
          </button>
        )}
        {currentUser && currentUser.role === 'admin' && canDeleteTicket(currentUser, ticket) && (
          <button type="button" className="btn-danger" onClick={() => setConfirmDeleteOpen(true)}>
            Delete
          </button>
        )}
      </div>

      <ConfirmModal
        open={confirmCloseOpen}
        title="Close ticket"
        message={`Close ${ticket.id || ''}?`}
        requireReason={true}
        danger={false}
        onConfirm={handleCloseTicket}
        onCancel={() => setConfirmCloseOpen(false)}
      />

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete ticket"
        message="Permanently remove this ticket?"
        requireReason={false}
        danger={true}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}

export function mapStateToProps(state, ownProps) {
  const selected = selectSelectedTicket(state);
  const items = (state.tickets && state.tickets.items) || [];
  const ticket = selected || items.find((item) => item.id === ownProps.ticketId) || null;
  return { ticket };
}

export default connect(mapStateToProps)(TicketDetailModal);
