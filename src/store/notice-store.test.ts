import { expect } from '@open-wc/testing';
import { NoticeStore } from './notice-store';
import type { NoticeItem } from '../http/api-client';

describe('NoticeStore', () => {
  let store: NoticeStore;

  beforeEach(async () => {
    localStorage.clear();
    store = new NoticeStore();
    await store.init();
  });

  it('seeds initial notices from localStorage mock data', () => {
    expect(store.snapshot).to.have.lengthOf(2);
    expect(localStorage.getItem('demo-notice-board-items')).to.not.be.null;
  });

  it('adds a new notice and exposes it in snapshot', async () => {
    await store.addNotice({ title: '新系统上线通知', category: '公告', pinned: false });
    expect(store.snapshot).to.have.lengthOf(3);
    expect(store.snapshot.some((n) => n.title === '新系统上线通知')).to.equal(true);
  });

  it('removes a notice immutably by id', async () => {
    const before = store.snapshot;
    await store.removeNotice('seed-1');
    expect(store.snapshot).to.not.equal(before);
    expect(store.snapshot).to.have.lengthOf(1);
    expect(store.snapshot.find((n) => n.id === 'seed-1')).to.be.undefined;
  });

  it('toggles pinned flag and orders pinned notices first', async () => {
    expect(store.sorted[0].id).to.equal('seed-1');
    await store.togglePin('seed-2');
    const pinned = store.sorted.find((n) => n.id === 'seed-2');
    expect(pinned?.pinned).to.equal(true);
    await store.togglePin('seed-1');
    expect(store.sorted.every((n: NoticeItem, i: number, arr: NoticeItem[]) => i === 0 || !n.pinned || arr[i - 1].pinned)).to.equal(true);
  });

  it('notifies subscribers and stops after unsubscribe', async () => {
    const received: number[] = [];
    const listener = (items: readonly NoticeItem[]) => received.push(items.length);

    store.subscribe(listener);
    expect(received).to.deep.equal([2]);

    await store.addNotice({ title: '订阅测试', category: '通知', pinned: true });
    expect(received[received.length - 1]).to.equal(3);

    store.unsubscribe(listener);
    await store.removeNotice('seed-1');
    expect(received[received.length - 1]).to.equal(3);
  });
});
