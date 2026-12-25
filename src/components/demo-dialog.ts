import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import { BaseElement } from './base-element';

@customElement('demo-dialog')
export class DemoDialog extends BaseElement {
  @property({ type: Boolean }) open = false;
  @property({ type: String }) heading = '';

  static styles = [
    BaseElement.styles,
    css`
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgb(0 0 0 / 35%);
        display: grid;
        place-items: center;
      }
      .panel {
        background: var(--demo-surface);
        border-radius: 8px;
        padding: 1.25rem;
        min-width: 260px;
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
        margin-top: 1rem;
      }
    `,
  ];

  private close(confirmed: boolean) {
    this.open = false;
    this.dispatchEvent(
      new CustomEvent('demo-close', { detail: { confirmed }, bubbles: true, composed: true })
    );
  }

  render() {
    return html`
      ${when(
        this.open,
        () => html`
          <div class="backdrop" role="presentation">
            <section class="panel" role="dialog" aria-label=${this.heading}>
              <h3>${this.heading}</h3>
              <div><slot></slot></div>
              <div class="actions">
                <button type="button" class="cancel" @click=${() => this.close(false)}>取消</button>
                <button type="button" class="confirm" @click=${() => this.close(true)}>确认</button>
              </div>
            </section>
          </div>
        `
      )}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-dialog': DemoDialog;
  }
}
