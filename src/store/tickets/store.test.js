import {
  removeTicket,
  saveTicketChanges,
  selectTicket,
  setKeywordFilter,
  setPageFilter,
  setPriorityFilter,
  setStatusFilter,
  submitNewTicket,
  ticketsLoadFailure,
  ticketsLoadRequest,
  ticketsLoadSuccess,
} from './actions';
import { createTicketStore } from './index';
import { selectFilteredTickets, selectPaginatedTickets, selectSelectedTicket, selectTicketCountsByStatus } from './selectors';

function createMemoryLocalStorage() {
  const store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
  };
}

describe('store/tickets', () => {
  beforeEach(() => {
    global.localStorage = createMemoryLocalStorage();
    global.window = { localStorage: global.localStorage };
  });

  afterEach(() => {
    delete global.localStorage;
    delete global.window;
  });

  test('ticketsReducer handles loading, success, failure and selection', () => {
    const store = createTicketStore();
    store.dispatch(ticketsLoadRequest());
    expect(store.getState().tickets.loading).toBe(true);

    const items = [
      { id: 'T-1', title: 'One', status: 'open', priority: 'high' },
      { id: 'T-2', title: 'Two', status: 'closed', priority: 'low' },
    ];
    store.dispatch(ticketsLoadSuccess(items));
    expect(store.getState().tickets.items).toHaveLength(2);
    expect(store.getState().tickets.loading).toBe(false);

    store.dispatch(selectTicket('T-2'));
    expect(selectSelectedTicket(store.getState()).title).toBe('Two');

    store.dispatch(ticketsLoadFailure(new Error('boom')));
    expect(store.getState().tickets.error).toBe('boom');
  });

  test('filtersReducer updates filters and persists to localStorage', () => {
    const store = createTicketStore();
    store.dispatch(setStatusFilter('open'));
    store.dispatch(setPriorityFilter('high'));
    store.dispatch(setKeywordFilter('One'));
    store.dispatch(setPageFilter(3));

    expect(store.getState().filters).toMatchObject({ status: 'open', priority: 'high', keyword: 'One', page: 3 });
    expect(global.localStorage.getItem('ticket_desk_last_filter')).toContain('"status":"open"');
  });

  test('selectors filter, paginate and count tickets', () => {
    const store = createTicketStore();
    store.dispatch(ticketsLoadSuccess([
      { id: 'T-1', title: 'Alpha bug', status: 'open', priority: 'high' },
      { id: 'T-2', title: 'Beta task', status: 'open', priority: 'low' },
      { id: 'T-3', title: 'Gamma', status: 'closed', priority: 'low' },
    ]));
    expect(selectTicketCountsByStatus(store.getState())).toMatchObject({ all: 3, open: 2, closed: 1 });

    store.dispatch(setStatusFilter('open'));
    store.dispatch(setPageFilter(2));
    expect(selectFilteredTickets(store.getState())).toHaveLength(2);
    const paged = selectPaginatedTickets(store.getState());
    expect(paged.total).toBe(2);
  });

  test('async thunks create, update and remove tickets via mock API', async () => {
    const store = createTicketStore();
    const created = await submitNewTicket(store.dispatch, { title: 'Async ticket' });
    expect(store.getState().tickets.items.some((t) => t.id === created.id)).toBe(true);

    await saveTicketChanges(store.dispatch, created.id, { status: 'in_progress' });
    const updated = store.getState().tickets.items.find((t) => t.id === created.id);
    expect(updated.status).toBe('in_progress');

    await removeTicket(store.dispatch, created.id);
    expect(store.getState().tickets.items.some((t) => t.id === created.id)).toBe(false);
  });
});
