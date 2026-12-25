import { createTicket, deleteTicket, fetchTickets, updateTicket } from '../../api/client';

export const TICKETS_LOAD_REQUEST = 'TICKETS_LOAD_REQUEST';
export const TICKETS_LOAD_SUCCESS = 'TICKETS_LOAD_SUCCESS';
export const TICKETS_LOAD_FAILURE = 'TICKETS_LOAD_FAILURE';
export const TICKET_CREATE_SUCCESS = 'TICKET_CREATE_SUCCESS';
export const TICKET_UPDATE_SUCCESS = 'TICKET_UPDATE_SUCCESS';
export const TICKET_DELETE_SUCCESS = 'TICKET_DELETE_SUCCESS';
export const TICKET_SELECT = 'TICKET_SELECT';

export const FILTER_SET_STATUS = 'FILTER_SET_STATUS';
export const FILTER_SET_PRIORITY = 'FILTER_SET_PRIORITY';
export const FILTER_SET_KEYWORD = 'FILTER_SET_KEYWORD';
export const FILTER_SET_PAGE = 'FILTER_SET_PAGE';
export const FILTER_RESET = 'FILTER_RESET';

export function ticketsLoadRequest() {
  return { type: TICKETS_LOAD_REQUEST };
}

export function ticketsLoadSuccess(items) {
  return { type: TICKETS_LOAD_SUCCESS, payload: items };
}

export function ticketsLoadFailure(error) {
  return { type: TICKETS_LOAD_FAILURE, payload: error && error.message ? error.message : String(error) };
}

export function ticketCreateSuccess(ticket) {
  return { type: TICKET_CREATE_SUCCESS, payload: ticket };
}

export function ticketUpdateSuccess(ticket) {
  return { type: TICKET_UPDATE_SUCCESS, payload: ticket };
}

export function ticketDeleteSuccess(id) {
  return { type: TICKET_DELETE_SUCCESS, payload: id };
}

export function selectTicket(id) {
  return { type: TICKET_SELECT, payload: id };
}

export function setStatusFilter(status) {
  return { type: FILTER_SET_STATUS, payload: status };
}

export function setPriorityFilter(priority) {
  return { type: FILTER_SET_PRIORITY, payload: priority };
}

export function setKeywordFilter(keyword) {
  return { type: FILTER_SET_KEYWORD, payload: keyword };
}

export function setPageFilter(page) {
  return { type: FILTER_SET_PAGE, payload: page };
}

export function resetFilters() {
  return { type: FILTER_RESET };
}

export async function loadTickets(dispatch, params) {
  dispatch(ticketsLoadRequest());
  try {
    const items = await fetchTickets(params);
    dispatch(ticketsLoadSuccess(items));
    return items;
  } catch (err) {
    dispatch(ticketsLoadFailure(err));
    throw err;
  }
}

export async function submitNewTicket(dispatch, payload) {
  const ticket = await createTicket(payload);
  dispatch(ticketCreateSuccess(ticket));
  return ticket;
}

export async function saveTicketChanges(dispatch, id, patch) {
  const ticket = await updateTicket(id, patch);
  dispatch(ticketUpdateSuccess(ticket));
  return ticket;
}

export async function removeTicket(dispatch, id) {
  await deleteTicket(id);
  dispatch(ticketDeleteSuccess(id));
  return id;
}
