import moment from 'moment';
import { ALLOWED_TRANSITIONS } from '../constants/tickets';

export function formatTicketTime(isoStr) {
  if (!isoStr) {
    return '-';
  }
  const parsed = moment(isoStr);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm') : '-';
}

export function isTicketOverdue(ticket, now) {
  if (!ticket || !ticket.dueDate || ticket.status === 'closed') {
    return false;
  }
  const due = moment(ticket.dueDate);
  const reference = now ? moment(now) : moment();
  return due.isValid() && due.isBefore(reference);
}

export function canEditTicket(user, ticket) {
  if (!user || !ticket || ticket.status === 'closed') {
    return false;
  }
  if (user.role === 'admin') {
    return true;
  }
  if (user.role === 'agent') {
    return !ticket.assignee || ticket.assignee === user.username || ticket.assignee === user.name;
  }
  return false;
}

export function canDeleteTicket(user, ticket) {
  return Boolean(user && user.role === 'admin' && ticket && ticket.status !== 'in_progress');
}

export function canTransitionStatus(fromStatus, toStatus) {
  const next = ALLOWED_TRANSITIONS[fromStatus];
  return Array.isArray(next) && next.indexOf(toStatus) !== -1;
}

export function filterTickets(tickets, filters) {
  const list = Array.isArray(tickets) ? tickets : [];
  const { status, priority, keyword } = filters || {};
  const normalizedKeyword = (keyword || '').trim().toLowerCase();

  return list.filter((ticket) => {
    if (!ticket) {
      return false;
    }
    if (status && status !== 'all' && ticket.status !== status) {
      return false;
    }
    if (priority && priority !== 'all' && ticket.priority !== priority) {
      return false;
    }
    if (!normalizedKeyword) {
      return true;
    }
    const haystack = `${ticket.title || ''} ${ticket.id || ''} ${ticket.assignee || ''}`.toLowerCase();
    return haystack.indexOf(normalizedKeyword) !== -1;
  });
}

export function paginateTickets(tickets, page, pageSize) {
  const list = Array.isArray(tickets) ? tickets : [];
  const size = Math.max(1, Number(pageSize) || 5);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const start = (currentPage - 1) * size;

  return {
    items: list.slice(start, start + size),
    page: currentPage,
    pageSize: size,
    total,
    totalPages,
  };
}

export function getNextStatus(currentStatus) {
  const transitions = ALLOWED_TRANSITIONS[currentStatus] || [];
  return transitions[0] || currentStatus;
}
