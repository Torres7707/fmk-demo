import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import {
  loadTickets,
  removeTicket,
  selectTicket,
  setKeywordFilter,
  setPageFilter,
  setPriorityFilter,
  setStatusFilter,
  submitNewTicket,
} from '../../store/tickets/actions';
import {
  selectPaginatedTickets,
  selectSelectedTicket,
  selectTicketCountsByStatus,
} from '../../store/tickets/selectors';
import { formatTicketTime, isTicketOverdue } from '../../utils/ticketUtils';

export function TicketListPage(props) {
  const { items, total, page, totalPages, loading, error, filters, currentUser } = props;
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = JSON.parse(localStorage.getItem('ticket_desk_last_filter') || 'null');
        if (saved && saved.status && saved.status !== filters.status) {
          props.dispatch(setStatusFilter(saved.status));
        }
      } catch (err) {
        // Ignore invalid persisted filter payloads.
      }
    }
    loadTickets(props.dispatch, {});
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!newTitle.trim()) {
      return;
    }
    await submitNewTicket(props.dispatch, { title: newTitle.trim() });
    setNewTitle('');
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteId) {
      await removeTicket(props.dispatch, pendingDeleteId);
      setPendingDeleteId(null);
    }
  };

  const handleOpen = (id) => {
    props.onSelectTicket(id);
    if (props.onOpenTicket) {
      props.onOpenTicket(id);
    }
  };

  return (
    <div className="ticket-list-page">
      <header className="page-header">
        <h1>Ticket Desk</h1>
        <p>Signed in as {(currentUser && currentUser.name) || 'Guest'}</p>
      </header>

      <section className="summary-cards">
        {['open', 'in_progress', 'resolved', 'closed'].map((status) => (
          <StatusBadge
            key={status}
            status={status}
            overdue={false}
            showHealth={false}
            onSelect={(s) => props.dispatch(setStatusFilter(s))}
          />
        ))}
        <span className="total-count">Total: {total || 0}</span>
      </section>

      <section className="filters-bar">
        <select
          value={filters.status || 'all'}
          onChange={(e) => props.dispatch(setStatusFilter(e.target.value))}
          aria-label="Status filter"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={filters.priority || 'all'}
          onChange={(e) => props.dispatch(setPriorityFilter(e.target.value))}
          aria-label="Priority filter"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <input
          type="search"
          value={filters.keyword || ''}
          onChange={(e) => props.dispatch(setKeywordFilter(e.target.value))}
          placeholder="Search title, id or assignee"
        />
      </section>

      <form className="create-bar" onSubmit={handleCreate}>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New ticket title"
        />
        <button type="submit" disabled={!newTitle.trim()}>
          Create Ticket
        </button>
      </form>

      {loading && <p className="loading">Loading tickets…</p>}
      {error && <p className="error-text">{error}</p>}

      <table className="ticket-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((ticket) => (
            <tr key={ticket.id} onClick={() => handleOpen(ticket.id)}>
              <td>{ticket.id}</td>
              <td>{ticket.title || 'Untitled'}</td>
              <td>
                <StatusBadge
                  status={ticket.status}
                  priority={ticket.priority}
                  overdue={isTicketOverdue(ticket)}
                />
              </td>
              <td>{ticket.assignee || 'Unassigned'}</td>
              <td>{formatTicketTime(ticket.updatedAt)}</td>
              <td>
                {currentUser && currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setPendingDeleteId(ticket.id);
                    }}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <nav className="pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => props.dispatch(setPageFilter(page - 1))}
        >
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => props.dispatch(setPageFilter(page + 1))}
        >
          Next
        </button>
      </nav>

      <ConfirmModal
        open={Boolean(pendingDeleteId)}
        title="Delete ticket"
        message={pendingDeleteId ? `Delete ${pendingDeleteId}?` : ''}
        danger={true}
        requireReason={false}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}

export function mapStateToProps(state) {
  const paginated = selectPaginatedTickets(state);
  return {
    items: paginated.items,
    total: paginated.total,
    page: paginated.page,
    pageSize: paginated.pageSize,
    totalPages: paginated.totalPages,
    loading: state.tickets.loading,
    error: state.tickets.error,
    filters: state.filters,
    counts: selectTicketCountsByStatus(state),
    selectedTicket: selectSelectedTicket(state),
  };
}

export function mapDispatchToProps(dispatch) {
  return {
    dispatch,
    onSelectTicket: (id) => dispatch(selectTicket(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(TicketListPage);
