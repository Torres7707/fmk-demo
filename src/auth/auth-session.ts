export interface SessionUser {
  id: string;
  name: string;
}

const TOKEN_KEY = 'demo-notice-token';
const USER_KEY = 'demo-notice-user';

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getUser(): SessionUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function setUser(user: SessionUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function ensureDemoSession(): SessionUser {
  const existing = getUser();
  if (existing && getToken()) return existing;
  const user: SessionUser = { id: 'demo-editor', name: '公告管理员' };
  setToken('demo-local-mock-token');
  setUser(user);
  return user;
}
