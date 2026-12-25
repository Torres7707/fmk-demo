exports.TICKET_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};

exports.TICKET_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

exports.STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

exports.ALLOWED_TRANSITIONS = {
  open: ['in_progress', 'closed'],
  in_progress: ['resolved', 'open'],
  resolved: ['closed', 'in_progress'],
  closed: ['open'],
};

exports.API_ENDPOINTS = {
  LIST: '/api/v1/tickets',
  DETAIL: '/api/v1/tickets',
};

exports.DEFAULT_PAGE_SIZE = 5;

exports.STORAGE_KEYS = {
  TOKEN: 'ticket_desk_token',
  USER: 'ticket_desk_user',
  TICKETS_MOCK: 'ticket_desk_mock_data',
  LAST_FILTER: 'ticket_desk_last_filter',
};

exports.SEED_TICKETS = [
  {
    id: 'TKT-1001', title: 'Cannot sign in to workspace', status: 'open', priority: 'urgent', assignee: 'alice',
    description: 'Users report invalid session errors after credential reset.',
    dueDate: '2026-12-20T12:00:00.000Z', createdAt: '2026-12-18T09:30:00.000Z', updatedAt: '2026-12-18T09:30:00.000Z',
  },
  {
    id: 'TKT-1002', title: 'Export CSV misses custom columns', status: 'in_progress', priority: 'high', assignee: 'bob',
    description: 'Custom fields are omitted when exporting filtered tickets.',
    dueDate: '2026-12-28T18:00:00.000Z', createdAt: '2026-12-19T10:15:00.000Z', updatedAt: '2026-12-21T14:00:00.000Z',
  },
  {
    id: 'TKT-1003', title: 'Update billing contact email', status: 'resolved', priority: 'medium', assignee: 'alice',
    description: 'Request from account owner to change invoice recipient.',
    dueDate: '2026-12-24T18:00:00.000Z', createdAt: '2026-12-20T08:00:00.000Z', updatedAt: '2026-12-22T11:20:00.000Z',
  },
  {
    id: 'TKT-1004', title: 'Dark mode contrast issue on badges', status: 'open', priority: 'low', assignee: '',
    description: 'Status badges are hard to read with dark theme enabled.',
    dueDate: '2026-12-30T18:00:00.000Z', createdAt: '2026-12-21T13:45:00.000Z', updatedAt: '2026-12-21T13:45:00.000Z',
  },
  {
    id: 'TKT-1005', title: 'Webhook retries delayed by 30 minutes', status: 'in_progress', priority: 'urgent', assignee: 'carol',
    description: 'Delivery queue lagging behind expected retry schedule.',
    dueDate: '2026-12-19T18:00:00.000Z', createdAt: '2026-12-17T16:10:00.000Z', updatedAt: '2026-12-22T07:50:00.000Z',
  },
  {
    id: 'TKT-1006', title: 'Archive legacy project workspace', status: 'closed', priority: 'medium', assignee: 'bob',
    description: 'Cleanup request approved by workspace owner.',
    dueDate: '2026-12-15T18:00:00.000Z', createdAt: '2026-12-10T09:00:00.000Z', updatedAt: '2026-12-14T15:30:00.000Z',
  },
];
