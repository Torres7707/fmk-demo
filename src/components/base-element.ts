import { LitElement, css, html, type CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';

export class BaseElement extends LitElement {
  @property({ type: Boolean }) loading = false;
  @property({ type: String }) errorMessage = '';

  static styles: CSSResultGroup = css`
    :host {
      --demo-surface: #ffffff;
      --demo-border: #d8dee9;
      --demo-text: #1f2937;
      --demo-muted: #6b7280;
      --demo-accent: #2563eb;
      --demo-danger: #dc2626;
      display: block;
      color: var(--demo-text);
      font-family: system-ui, -apple-system, sans-serif;
    }
    .status-error {
      color: var(--demo-danger);
      margin: 0.5rem 0;
    }
    .status-loading {
      color: var(--demo-muted);
      margin: 0.5rem 0;
    }
  `;

  emitEvent<T>(name: string, detail: T): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  protected renderStatusBanner() {
    return html`
      ${this.loading ? html`<p class="status-loading" role="status">加载中…</p>` : ''}
      ${this.errorMessage
        ? html`<p class="status-error" role="alert">${this.errorMessage}</p>`
        : ''}
    `;
  }
}
