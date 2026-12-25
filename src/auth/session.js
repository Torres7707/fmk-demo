import { STORAGE_KEYS } from '../constants/tickets';

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function getAuthToken() {
  const storage = getStorage();
  return storage ? storage.getItem('ticket_desk_token') : null;
}

export function getCurrentUser() {
  const storage = getStorage();
  if (!storage) {
    return null;
  }
  const raw = storage.getItem('ticket_desk_user');
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

export function saveSession(token, user) {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  storage.setItem('ticket_desk_token', token || '');
  storage.setItem('ticket_desk_user', JSON.stringify(user || null));
  storage.setItem(STORAGE_KEYS.TOKEN, token || '');
}

export function clearSession() {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  storage.removeItem('ticket_desk_token');
  storage.removeItem('ticket_desk_user');
}

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

export function hasRole(role) {
  const user = getCurrentUser();
  if (!user) {
    return false;
  }
  if (Array.isArray(role)) {
    return role.indexOf(user.role) !== -1;
  }
  return user.role === role;
}

const DEMO_USERS = {
  admin: { username: 'admin', name: 'Demo Admin', role: 'admin' },
  agent: { username: 'alice', name: 'Demo Agent', role: 'agent' },
  viewer: { username: 'viewer', name: 'Demo Viewer', role: 'viewer' },
};

export function loginAsDemoRole(role) {
  const user = DEMO_USERS[role] || DEMO_USERS.agent;
  const token = `demo-token-${user.role}`;
  saveSession(token, user);
  return { token, user };
}
