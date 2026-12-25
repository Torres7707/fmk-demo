import { html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { ContextProvider } from '@lit/context';
import { BaseElement } from '../components/base-element';
import { NoticeStore, noticeStoreContext } from '../store/notice-store';
import { ensureDemoSession } from '../auth/auth-session';
import { navigate, resolveRoute, routes, type RoutePath } from '../router/notice-router';
import type { NoticeItem } from '../http/api-client';
import './notice-list';
import './notice-form';

@customElement('demo-notice-app')
export class DemoNoticeApp extends BaseElement {
  @state() private notices: NoticeItem[] = [];
  @state() private route: RoutePath = 'list';

  private store = new NoticeStore();
  private provider = new ContextProvider(this, { context: noticeStoreContext });
  private onHashChange = () => {
    void resolveRoute(window.location.hash, (next) => (this.route = next));
  };

  static styles = [
    BaseElement.styles,
    css`
      .shell {
        max-width: 840px;
        margin: 0 auto;
        padding: 2rem 1rem;
      }
      nav {
        display: flex;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }
      .panel {
        background: var(--demo-surface);
        border: 1px solid var(--demo-border);
        border-radius: 10px;
        padding: 1rem;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.provider.setValue(this.store);
    ensureDemoSession();
    this.store.subscribe(this.onNotices);
    window.addEventListener('hashchange', this.onHashChange);
    void this.store.init();
    void resolveRoute(window.location.hash, (next) => (this.route = next));
  }

  disconnectedCallback() {
    this.store.unsubscribe(this.onNotices);
    window.removeEventListener('hashchange', this.onHashChange);
    super.disconnectedCallback();
  }

  private onNotices = (notices: readonly NoticeItem[]) => {
    this.notices = [...notices];
  };

  private async onNoticeSubmit(event: CustomEvent<{ title: string; category: string; pinned: boolean }>) {
    this.loading = true;
    try {
      await this.store.addNotice(event.detail);
      navigate('list');
    } catch (err) {
      this.errorMessage = (err as Error).message;
    } finally {
      this.loading = false;
    }
  }

  render() {
    return html`
      <main class="shell">
        <h1>团队公告板</h1>
        ${this.renderStatusBanner()}
        <nav>
          ${(Object.keys(routes) as RoutePath[]).map(
            (key) => html`<a href=${routes[key].hash}>${routes[key].label}</a>`
          )}
        </nav>
        <section class="panel">
          ${this.route === 'compose'
            ? html`<demo-notice-form @notice-submit=${this.onNoticeSubmit}></demo-notice-form>`
            : html`
                <demo-notice-list
                  .notices=${this.notices}
                  .loading=${this.loading}
                  @notice-delete=${(e: CustomEvent<{ id: string }>) => void this.store.removeNotice(e.detail.id)}
                  @notice-toggle-pin=${(e: CustomEvent<{ id: string }>) => void this.store.togglePin(e.detail.id)}
                ></demo-notice-list>
              `}
        </section>
      </main>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-notice-app': DemoNoticeApp;
  }
}
