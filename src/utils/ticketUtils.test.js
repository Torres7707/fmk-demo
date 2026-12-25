import {
  canDeleteTicket,
  canEditTicket,
  canTransitionStatus,
  filterTickets,
  formatTicketTime,
  isTicketOverdue,
  paginateTickets,
} from './ticketUtils';

const sampleTickets = [
  { id: 'TKT-1', title: 'Login fails', status: 'open', priority: 'urgent', assignee: 'alice', dueDate: '2026-01-01T00:00:00.000Z' },
  { id: 'TKT-2', title: 'CSV export', status: 'in_progress', priority: 'high', assignee: 'bob', dueDate: '2099-01-01T00:00:00.000Z' },
  { id: 'TKT-3', title: 'Closed task', status: 'closed', priority: 'low', assignee: '', dueDate: '2020-01-01T00:00:00.000Z' },
];

describe('ticketUtils', () => {
  test('formatTicketTime formats ISO strings and handles empty values', () => {
    expect(formatTicketTime('2026-12-18T09:30:00.000Z')).toBe(momentUtc('2026-12-18T09:30:00.000Z'));
    expect(formatTicketTime('')).toBe('-');
    expect(formatTicketTime(null)).toBe('-');
  });

  test('isTicketOverdue ignores closed tickets and future due dates', () => {
    expect(isTicketOverdue(sampleTickets[0], '2026-06-01T00:00:00.000Z')).toBe(true);
    expect(isTicketOverdue(sampleTickets[1], '2026-06-01T00:00:00.000Z')).toBe(false);
    expect(isTicketOverdue(sampleTickets[2], '2026-06-01T00:00:00.000Z')).toBe(false);
  });

  test('canEditTicket and canDeleteTicket enforce role rules', () => {
    const admin = { username: 'root', role: 'admin' };
    const agent = { username: 'alice', role: 'agent' };
    const viewer = { username: 'vis', role: 'viewer' };

    expect(canEditTicket(admin, sampleTickets[1])).toBe(true);
    expect(canEditTicket(admin, sampleTickets[2])).toBe(false);
    expect(canEditTicket(agent, sampleTickets[0])).toBe(true);
    expect(canEditTicket(agent, sampleTickets[1])).toBe(false);
    expect(canEditTicket(agent, sampleTickets[2])).toBe(false);
    expect(canEditTicket(viewer, sampleTickets[0])).toBe(false);

    expect(canDeleteTicket(admin, sampleTickets[0])).toBe(true);
    expect(canDeleteTicket(admin, sampleTickets[1])).toBe(false);
    expect(canDeleteTicket(agent, sampleTickets[0])).toBe(false);
  });

  test('canTransitionStatus checks allowed transitions', () => {
    expect(canTransitionStatus('open', 'in_progress')).toBe(true);
    expect(canTransitionStatus('open', 'resolved')).toBe(false);
    expect(canTransitionStatus('unknown', 'open')).toBe(false);
  });

  test('filterTickets filters by status, priority and keyword', () => {
    expect(filterTickets(sampleTickets, { status: 'open' })).toHaveLength(1);
    expect(filterTickets(sampleTickets, { priority: 'high' })).toHaveLength(1);
    expect(filterTickets(sampleTickets, { keyword: 'BOB' })[0].id).toBe('TKT-2');
    expect(filterTickets(sampleTickets, { keyword: 'tkt-1' })[0].title).toBe('Login fails');
    expect(filterTickets(sampleTickets, {})).toHaveLength(3);
    expect(filterTickets(null, {})).toEqual([]);
  });

  test('paginateTickets returns bounded page metadata', () => {
    const page2 = paginateTickets(sampleTickets, 2, 2);
    expect(page2).toMatchObject({ page: 2, pageSize: 2, total: 3, totalPages: 2 });
    expect(page2.items.map((t) => t.id)).toEqual(['TKT-3']);

    const overflow = paginateTickets(sampleTickets, 99, 2);
    expect(overflow.page).toBe(2);
  });
});

function momentUtc(iso) {
  return require('moment')(iso).format('YYYY-MM-DD HH:mm');
}
