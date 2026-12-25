import { combineReducers, createStore } from 'redux';
import filtersReducer from './filtersReducer';
import ticketsReducer from './ticketsReducer';

export const ticketDeskReducer = combineReducers({
  tickets: ticketsReducer,
  filters: filtersReducer,
});

export function createTicketStore(preloadedState) {
  return createStore(ticketDeskReducer, preloadedState);
}

export default ticketDeskReducer;
