import { afterEach, describe, expect, it } from 'vitest';
import './demo-app-shell';

describe('demo-app-shell', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('registers the custom element and renders the starter heading in shadow DOM', async () => {
    expect(customElements.get('demo-app-shell')).toBeDefined();

    const el = document.createElement('demo-app-shell');
    document.body.appendChild(el);
    await el.updateComplete;

    const heading = el.shadowRoot?.querySelector('h1');
    expect(heading).not.toBeNull();
    expect(heading?.textContent?.trim()).toContain('FMK Demo · Open-WC 起点骨架');
  });

  it('renders onboarding placeholder hints referencing legacy and exemplar branches', async () => {
    const el = document.createElement('demo-app-shell');
    document.body.appendChild(el);
    await el.updateComplete;

    const text = el.shadowRoot?.textContent ?? '';
    expect(text).toContain('迁移尚未开始');
    expect(text).toContain('legacy');
    expect(text).toContain('exemplar');
    expect(text).toContain('README.md');
  });
});
