import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { BaseElement } from './base-element';

@customElement('demo-card')
export class DemoCard extends BaseElement {
  @property({ type: String }) heading = '';

  static styles = [
    BaseElement.styles,
    css`
      .card {
        background: var(--demo-surface);
        border: 1px solid var(--demo-border);
        border-radius: 8px;
        padding: 1rem;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
      }
      .actions {
        margin-top: 0.75rem;
        display: flex;
        gap: 0.5rem;
      }
    `,
  ];

  render() {
    return html`
      <article class="card" part="card">
        <div class="header">
          <strong>${this.heading}</strong>
          <slot name="header"></slot>
        </div>
        <div class="body"><slot></slot></div>
        <div class="actions"><slot name="actions"></slot></div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-card': DemoCard;
  }
}
