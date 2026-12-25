import { createContext } from '@lit/context';
import { noticeApi, type NoticeDraft, type NoticeItem } from '../http/api-client';

export type NoticeListener = (notices: readonly NoticeItem[]) => void;

export interface NoticeStoreState {
  notices: NoticeItem[];
  loading: boolean;
  errorMessage: string;
}

export const noticeStoreContext = createContext<NoticeStore>('demo-notice-store');

export class NoticeStore {
  private notices: NoticeItem[] = [];
  private listeners = new Set<NoticeListener>();

  async init(): Promise<void> {
    this.notices = [...(await noticeApi.list())];
    this.notify();
  }

  get snapshot(): readonly NoticeItem[] {
    return this.notices;
  }

  get sorted(): NoticeItem[] {
    return [...this.notices].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  subscribe(listener: NoticeListener): void {
    this.listeners.add(listener);
    listener(this.sorted);
  }

  unsubscribe(listener: NoticeListener): void {
    this.listeners.delete(listener);
  }

  async addNotice(draft: NoticeDraft): Promise<void> {
    this.notices = [...(await noticeApi.create(draft))];
    this.notify();
  }

  async removeNotice(id: string): Promise<void> {
    this.notices = [...(await noticeApi.remove(id))];
    this.notify();
  }

  async togglePin(id: string): Promise<void> {
    this.notices = [...(await noticeApi.togglePin(id))];
    this.notify();
  }

  private notify(): void {
    const current = this.sorted;
    for (const listener of this.listeners) {
      listener(current);
    }
  }
}
