import { getToken } from '../auth/auth-session';

export type RoutePath = 'list' | 'compose';
export type Guard = (target: RoutePath) => RoutePath | Promise<RoutePath>;

export interface RouteDefinition {
  hash: string;
  label: string;
  beforeEnter?: Guard;
}

const requireLogin: Guard = (target) => {
  return getToken() ? target : 'list';
};

export const routes: Record<RoutePath, RouteDefinition> = {
  list: { hash: '#/notices', label: '公告列表' },
  compose: { hash: '#/notices/new', label: '发布公告', beforeEnter: requireLogin },
};

export function parseHash(hash: string): RoutePath {
  return hash.startsWith('#/notices/new') ? 'compose' : 'list';
}

export function navigate(path: RoutePath): void {
  window.location.hash = routes[path].hash;
}

export async function resolveRoute(
  hash: string,
  onChange: (route: RoutePath) => void
): Promise<RoutePath> {
  let next = parseHash(hash);
  const guard = routes[next].beforeEnter;
  if (guard) next = await guard(next);
  onChange(next);
  return next;
}
