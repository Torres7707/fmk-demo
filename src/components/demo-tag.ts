import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { BaseElement } from './base-element';

@customElement('demo-tag')
export class DemoTag extends BaseElement {
  @property({ type: String }) tone = 'neutral';
  @property({ type: Boolean }) outlined = false;

  static styles = [
    BaseElement.styles,
    css`
      :host {
        display: inline-block;
      }
      .tag {
        display: inline-block;
        border-radius: 999px;
        padding: 0.15rem 0.6rem;
        font-size: 0.75rem;
        border: 1px solid transparent;
        background: #e5e7eb;
        color: #374151;
      }
      .tag[data-tone='info'] {
        background: #dbeafe;
        color: #1d4ed8;
      }
      .tag[data-tone='warning'] {
        background: #fef3c7;
        color: #b45309;
      }
      .tag[data-outlined] {
        background: transparent;
        border-color: currentColor;
      }
    `,
  ];

  render() {
    return html`
      <span class="tag" data-tone=${this.tone} ?data-outlined=${this.outlined}>
        <slot></slot>
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-tag': DemoTag;
  }
}
