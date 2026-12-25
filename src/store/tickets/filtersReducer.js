import { DEFAULT_PAGE_SIZE } from '../../constants/tickets';
import {
  FILTER_RESET,
  FILTER_SET_KEYWORD,
  FILTER_SET_PAGE,
  FILTER_SET_PRIORITY,
  FILTER_SET_STATUS,
} from './actions';

function readPersistedFilter() {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = localStorage.getItem('ticket_desk_last_filter');
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

const persisted = readPersistedFilter();

const initialState = {
  status: (persisted && persisted.status) || 'all',
  priority: (persisted && persisted.priority) || 'all',
  keyword: (persisted && persisted.keyword) || '',
  page: (persisted && persisted.page) || 1,
  pageSize: (persisted && persisted.pageSize) || DEFAULT_PAGE_SIZE,
};

function persistFilters(state) {
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem('ticket_desk_last_filter', JSON.stringify({
      status: state.status,
      priority: state.priority,
      keyword: state.keyword,
      page: state.page,
      pageSize: state.pageSize,
    }));
  } catch (err) {
    // Ignore storage quota errors in restricted environments.
  }
}

export default function filtersReducer(state = initialState, action) {
  let next = state;
  switch (action.type) {
    case FILTER_SET_STATUS:
      next = { ...state, status: action.payload || 'all', page: 1 };
      break;
    case FILTER_SET_PRIORITY:
      next = { ...state, priority: action.payload || 'all', page: 1 };
      break;
    case FILTER_SET_KEYWORD:
      next = { ...state, keyword: action.payload || '', page: 1 };
      break;
    case FILTER_SET_PAGE:
      next = { ...state, page: Math.max(1, Number(action.payload) || 1) };
      break;
    case FILTER_RESET:
      next = { status: 'all', priority: 'all', keyword: '', page: 1, pageSize: state.pageSize };
      break;
    default:
      return state;
  }
  persistFilters(next);
  return next;
}
