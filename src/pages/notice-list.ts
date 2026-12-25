import { html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import dayjs from 'dayjs';
import { BaseElement } from '../components/base-element';
import type { NoticeItem } from '../http/api-client';
import '../components/demo-card';
import '../components/demo-tag';
import '../components/demo-dialog';

@customElement('demo-notice-list')
export class DemoNoticeList extends BaseElement {
  @property({ type: Array }) notices: NoticeItem[] = [];
  @state() private pendingDeleteId = '';

  static styles = [
    BaseElement.styles,
    css`
      .list {
        display: grid;
        gap: 0.75rem;
      }
      .meta {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--demo-muted);
        font-size: 0.8rem;
      }
      .empty {
        color: var(--demo-muted);
        padding: 1rem;
        text-align: center;
      }
    `,
  ];

  private confirmDelete(id: string) {
    this.pendingDeleteId = id;
  }

  private onDialogClose(event: CustomEvent<{ confirmed: boolean }>) {
    const id = this.pendingDeleteId;
    this.pendingDeleteId = '';
    if (event.detail.confirmed && id) {
      this.emitEvent('notice-delete', { id });
    }
  }

  private onTogglePin(id: string) {
    this.emitEvent('notice-toggle-pin', { id });
  }

  render() {
    const target = this.notices.find((n) => n.id === this.pendingDeleteId);
    return html`
      ${this.renderStatusBanner()}
      ${when(
        this.notices.length === 0 && !this.loading,
        () => html`<p class="empty">暂无公告</p>`,
        () => html`
          <div class="list">
            ${this.notices.map(
              (item) => html`
                <demo-card heading=${item.title}>
                  <div class="meta" slot="header">
                    ${item.pinned && html`<demo-tag tone="warning">置顶</demo-tag>`}
                    <demo-tag tone="info" ?outlined=${!item.pinned}>${item.category}</demo-tag>
                  </div>
                  <p>${item.body}</p>
                  <div class="meta">发布于 ${dayjs(item.createdAt).format('YYYY-MM-DD HH:mm')}</div>
                  <div slot="actions">
                    <button
                      type="button"
                      class="pin-btn"
                      ?disabled=${this.loading}
                      @click=${() => this.onTogglePin(item.id)}
                    >
                      ${item.pinned ? '取消置顶' : '置顶'}
                    </button>
                    <button
                      type="button"
                      class="delete-btn"
                      ?disabled=${this.loading}
                      @click=${() => this.confirmDelete(item.id)}
                    >
                      删除
                    </button>
                  </div>
                </demo-card>
              `
            )}
          </div>
        `
      )}
      <demo-dialog
        heading="删除公告"
        ?open=${Boolean(this.pendingDeleteId)}
        @demo-close=${this.onDialogClose}
      >
        确认删除「${target ? target.title : ''}」吗？
      </demo-dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-notice-list': DemoNoticeList;
  }
}
