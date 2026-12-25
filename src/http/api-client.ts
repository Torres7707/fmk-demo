import { getToken } from '../auth/auth-session';

export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  createdAt: string;
}

export type NoticeDraft = Pick<NoticeItem, 'title' | 'category'> & {
  pinned: boolean;
  body?: string;
};

const STORAGE_KEY = 'demo-notice-board-items';

const SEED_NOTICES: NoticeItem[] = [
  {
    id: 'seed-1',
    title: '季度技术分享会报名开启',
    body: '本周五下午三点在第二会议室举行前端架构专题分享。',
    category: '活动',
    pinned: true,
    createdAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'seed-2',
    title: '十二月值班表已更新',
    body: '请大家及时查看值班安排并同步到个人日历。',
    category: '通知',
    pinned: false,
    createdAt: '2026-12-22T02:30:00.000Z',
  },
];

function readLocalNotices(): NoticeItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_NOTICES));
      return [...SEED_NOTICES];
    }
    return JSON.parse(raw) as NoticeItem[];
  } catch {
    return [...SEED_NOTICES];
  }
}

function writeLocalNotices(items: NoticeItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function reportApiError(url: string, status: number, message: string): void {
  window.dispatchEvent(
    new CustomEvent('demo-api-error', {
      detail: { url, status, message },
      bubbles: true,
      composed: true,
    })
  );
}

export async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(url, { ...init, headers });
  if (!response.ok) {
    const message = `Request failed with status ${response.status}`;
    reportApiError(url, response.status, message);
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export const noticeApi = {
  async list(): Promise<NoticeItem[]> {
    return readLocalNotices();
  },
  async create(draft: NoticeDraft): Promise<NoticeItem[]> {
    if (!draft.title.trim()) {
      reportApiError('/mock/notices', 400, '公告标题不能为空');
      throw new Error('公告标题不能为空');
    }
    const created: NoticeItem = {
      id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: draft.title.trim(),
      body: draft.body?.trim() || '',
      category: draft.category || '通知',
      pinned: draft.pinned,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...readLocalNotices()];
    writeLocalNotices(next);
    return next;
  },
  async remove(id: string): Promise<NoticeItem[]> {
    const next = readLocalNotices().filter((item) => item.id !== id);
    writeLocalNotices(next);
    return next;
  },
  async togglePin(id: string): Promise<NoticeItem[]> {
    const next = readLocalNotices().map((item) =>
      item.id === id ? { ...item, pinned: !item.pinned } : item
    );
    writeLocalNotices(next);
    return next;
  },
};
