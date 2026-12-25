import {
  clearSession,
  getAuthToken,
  getCurrentUser,
  hasRole,
  isAuthenticated,
  loginAsDemoRole,
  saveSession,
} from './session';

function createLocalStorageMock() {
  const store = {};
  return {
    getItem: jest.fn((key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null)),
    setItem: jest.fn((key, value) => { store[key] = String(value); }),
    removeItem: jest.fn((key) => { delete store[key]; }),
    clear: jest.fn(() => { Object.keys(store).forEach((key) => delete store[key]); }),
  };
}

describe('auth/session', () => {
  beforeEach(() => {
    global.window = { localStorage: createLocalStorageMock() };
  });

  afterEach(() => {
    delete global.window;
  });

  test('saveSession and getCurrentUser persist token and user', () => {
    const user = { username: 'alice', role: 'agent' };
    saveSession('tok-123', user);
    expect(global.window.localStorage.setItem).toHaveBeenCalledWith('ticket_desk_token', 'tok-123');
    expect(getAuthToken()).toBe('tok-123');
    expect(getCurrentUser()).toEqual(user);
    expect(isAuthenticated()).toBe(true);
  });

  test('clearSession removes credentials', () => {
    saveSession('tok-123', { username: 'alice', role: 'agent' });
    clearSession();
    expect(global.window.localStorage.removeItem).toHaveBeenCalledWith('ticket_desk_token');
    expect(global.window.localStorage.removeItem).toHaveBeenCalledWith('ticket_desk_user');
    expect(getAuthToken()).toBeNull();
    expect(getCurrentUser()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });

  test('hasRole supports single role and role arrays', () => {
    loginAsDemoRole('admin');
    expect(hasRole('admin')).toBe(true);
    expect(hasRole(['agent', 'admin'])).toBe(true);
    expect(hasRole('viewer')).toBe(false);
  });

  test('handles malformed JSON and missing window safely', () => {
    global.window.localStorage.setItem('ticket_desk_user', '{bad json');
    expect(getCurrentUser()).toBeNull();
    delete global.window;
    expect(getAuthToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });
});
