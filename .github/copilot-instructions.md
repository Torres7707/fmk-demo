# Open-WC Notice Board Conventions

- All custom elements extend `BaseElement` (`src/components/base-element.ts`, which extends `LitElement`) and register with `@customElement('demo-...')`.
- Custom element tags use the `demo-` prefix and Shadow DOM with Lit `css` tagged templates and CSS custom property tokens.
- Cross Shadow DOM `CustomEvent`s must pass `{ detail, bubbles: true, composed: true }`; prefer `this.emitEvent(name, detail)`.
- Templates use `when()` for conditional blocks, `?attr=${...}` for boolean attributes, and never mutate reactive arrays in place.
- Never write reactive properties unconditionally in `updated()`; guard with `changedProperties.has(...)`.
- Pair every listener or subscription in `connectedCallback()` with cleanup in `disconnectedCallback()`.
- Query nodes with `this.renderRoot.querySelector(...)`, never `document.querySelector`.
- Unit tests live next to sources as `*.test.ts` and use `@open-wc/testing` (`fixture`, `html`, `expect`, `oneEvent`, `elementUpdated`) with `@web/test-runner`.
