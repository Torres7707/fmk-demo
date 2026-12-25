import { filterTickets, paginateTickets } from '../../utils/ticketUtils';

export function selectFilteredTickets(state) {
  const tickets = (state && state.tickets && state.tickets.items) || [];
  const filters = (state && state.filters) || {};
  return filterTickets(tickets, filters);
}

export function selectPaginatedTickets(state) {
  const filtered = selectFilteredTickets(state);
  const filters = (state && state.filters) || {};
  return paginateTickets(filtered, filters.page || 1, filters.pageSize || 5);
}

export function selectTicketCountsByStatus(state) {
  const items = (state && state.tickets && state.tickets.items) || [];
  const counts = { all: items.length, open: 0, in_progress: 0, resolved: 0, closed: 0 };
  items.forEach((ticket) => {
    if (ticket && Object.prototype.hasOwnProperty.call(counts, ticket.status)) {
      counts[ticket.status] += 1;
    }
  });
  return counts;
}

export function selectSelectedTicket(state) {
  const tickets = (state && state.tickets && state.tickets.items) || [];
  const selectedId = state && state.tickets && state.tickets.selectedId;
  return tickets.find((ticket) => ticket.id === selectedId) || null;
}
