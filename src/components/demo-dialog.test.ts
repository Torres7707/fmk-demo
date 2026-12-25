import { fixture, html, expect, oneEvent, elementUpdated } from '@open-wc/testing';
import './demo-dialog';
import type { DemoDialog } from './demo-dialog';

describe('demo-dialog', () => {
  it('renders nothing while closed and shows dialog after open becomes true', async () => {
    const element = await fixture<DemoDialog>(html`
      <demo-dialog heading="删除公告"></demo-dialog>
    `);
    expect(element.open).to.equal(false);
    expect(element.shadowRoot?.querySelector('[role="dialog"]')).to.be.null;

    element.open = true;
    await elementUpdated(element);

    const panel = element.shadowRoot?.querySelector('[role="dialog"]');
    expect(panel).to.exist;
    expect(panel?.getAttribute('aria-label')).to.equal('删除公告');
  });

  it('dispatches composed demo-close with confirmed=false on cancel', async () => {
    const element = await fixture<DemoDialog>(html`
      <demo-dialog open heading="提示"></demo-dialog>
    `);
    const listener = oneEvent(element, 'demo-close');
    const cancelButton = element.renderRoot.querySelector<HTMLButtonElement>('.cancel');
    expect(cancelButton).to.exist;
    cancelButton?.click();

    const event = await listener;
    expect(event.detail).to.deep.equal({ confirmed: false });
    expect(event.bubbles).to.equal(true);
    expect(event.composed).to.equal(true);
    expect(element.open).to.equal(false);
  });

  it('dispatches demo-close with confirmed=true on confirm', async () => {
    const element = await fixture<DemoDialog>(html`
      <demo-dialog open heading="提示"></demo-dialog>
    `);
    const listener = oneEvent(element, 'demo-close');
    const confirmButton = element.renderRoot.querySelector<HTMLButtonElement>('.confirm');
    confirmButton?.click();

    const event = await listener;
    expect(event.detail.confirmed).to.equal(true);
    expect(element.open).to.equal(false);
  });
});
