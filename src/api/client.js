import { API_ENDPOINTS, SEED_TICKETS, STORAGE_KEYS } from '../constants/tickets';
import { clearSession, getAuthToken } from '../auth/session';

function shouldUseRemoteApi() {
  return typeof process !== 'undefined' && process.env && process.env.USE_REMOTE_API === 'true';
}

export async function request(url, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    clearSession();
    if (typeof window !== 'undefined') {
      window.location.hash = '#/login';
    }
  }
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readMockTickets() {
  const storage = getStorage();
  if (!storage) {
    return SEED_TICKETS.map((ticket) => ({ ...ticket }));
  }
  const raw = storage.getItem(STORAGE_KEYS.TICKETS_MOCK);
  if (!raw) {
    const seeded = SEED_TICKETS.map((ticket) => ({ ...ticket }));
    storage.setItem(STORAGE_KEYS.TICKETS_MOCK, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return SEED_TICKETS.map((ticket) => ({ ...ticket }));
  }
}

function writeMockTickets(tickets) {
  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEYS.TICKETS_MOCK, JSON.stringify(tickets));
  }
  return tickets;
}

function filterLocalTickets(tickets, params = {}) {
  return tickets.filter((ticket) => {
    if (params.status && params.status !== 'all' && ticket.status !== params.status) {
      return false;
    }
    if (params.priority && params.priority !== 'all' && ticket.priority !== params.priority) {
      return false;
    }
    return true;
  });
}

export async function fetchTickets(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/api/v1/tickets?${query}` : '/api/v1/tickets';
    if (shouldUseRemoteApi()) {
      return await request(url);
    }
  } catch (err) {
    // Fall back to localStorage mock below.
  }
  return filterLocalTickets(readMockTickets(), params);
}

export async function fetchTicketById(id) {
  const endpoint = `/api/v1/tickets/${id}`;
  if (shouldUseRemoteApi()) {
    return request(endpoint);
  }
  const ticket = readMockTickets().find((item) => item.id === id);
  if (!ticket) {
    throw new Error(`Ticket ${id} not found`);
  }
  return ticket;
}

export async function createTicket(payload) {
  if (shouldUseRemoteApi()) {
    return request(API_ENDPOINTS.LIST, { method: 'POST', body: JSON.stringify(payload) });
  }
  const tickets = readMockTickets();
  const now = new Date().toISOString();
  const ticket = {
    id: payload.id || `TKT-${1000 + tickets.length + 1}`,
    title: payload.title || 'Untitled ticket',
    description: payload.description || '',
    status: payload.status || 'open',
    priority: payload.priority || 'medium',
    assignee: payload.assignee || '',
    dueDate: payload.dueDate || now,
    createdAt: now,
    updatedAt: now,
  };
  writeMockTickets([ticket, ...tickets]);
  return ticket;
}

export async function updateTicket(id, patch) {
  if (shouldUseRemoteApi()) {
    return request(`/api/v1/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
  }
  const tickets = readMockTickets();
  const index = tickets.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error(`Ticket ${id} not found`);
  }
  const updated = { ...tickets[index], ...patch, id, updatedAt: new Date().toISOString() };
  const next = tickets.slice();
  next[index] = updated;
  writeMockTickets(next);
  return updated;
}

export async function deleteTicket(id) {
  if (shouldUseRemoteApi()) {
    return request(`/api/v1/tickets/${id}`, { method: 'DELETE' });
  }
  const tickets = readMockTickets();
  writeMockTickets(tickets.filter((item) => item.id !== id));
  return { id };
}
