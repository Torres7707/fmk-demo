import { html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BaseElement } from '../components/base-element';

@customElement('demo-notice-form')
export class DemoNoticeForm extends BaseElement {
  @state() private draftTitle = '';
  @state() private category = '通知';
  @state() private pinned = false;

  static styles = [
    BaseElement.styles,
    css`
      form {
        display: grid;
        gap: 0.75rem;
        max-width: 520px;
      }
      label {
        display: grid;
        gap: 0.25rem;
        font-size: 0.9rem;
      }
      input,
      select {
        padding: 0.45rem 0.6rem;
        border: 1px solid var(--demo-border);
        border-radius: 6px;
      }
    `,
  ];

  private onTitleInput(event: Event) {
    this.draftTitle = (event.target as HTMLInputElement).value;
  }

  private onSubmit(event: Event) {
    event.preventDefault();
    const title = this.draftTitle.trim();
    if (!title) {
      this.errorMessage = '请输入公告标题';
      return;
    }
    this.errorMessage = '';
    const category = this.category;
    const pinned = this.pinned;
    this.dispatchEvent(
      new CustomEvent('notice-submit', {
        detail: { title, category, pinned },
        bubbles: true,
        composed: true,
      })
    );
    this.draftTitle = '';
    this.pinned = false;
  }

  render() {
    return html`
      ${this.renderStatusBanner()}
      <form @submit=${this.onSubmit}>
        <label>
          标题
          <input
            class="title-input"
            type="text"
            .value=${this.draftTitle}
            @input=${this.onTitleInput}
            placeholder="请输入公告标题"
          />
        </label>
        <label>
          分类
          <select class="category-select" .value=${this.category} @input=${(e: Event) => (this.category = (e.target as HTMLSelectElement).value)}>
            <option value="通知">通知</option>
            <option value="活动">活动</option>
            <option value="公告">公告</option>
          </select>
        </label>
        <label>
          <span>
            <input
              class="pinned-input"
              type="checkbox"
              .checked=${this.pinned}
              @change=${(e: Event) => (this.pinned = (e.target as HTMLInputElement).checked)}
            />
            设为置顶
          </span>
        </label>
        <button type="submit" ?disabled=${this.loading}>发布公告</button>
      </form>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-notice-form': DemoNoticeForm;
  }
}
