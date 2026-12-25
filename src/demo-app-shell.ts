import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('demo-app-shell')
export class DemoAppShell extends LitElement {
  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
      --_surface: var(--demo-surface, #ffffff);
      --_border: var(--demo-border, #d0d7de);
      --_text: var(--demo-text, #1f2328);
      --_muted: var(--demo-muted, #59636e);
      --_accent-bg: var(--demo-accent-bg, #ddf4ff);
      --_accent-text: var(--demo-accent-text, #0969da);
      color: var(--_text);
      padding: 2rem 1.25rem;
      box-sizing: border-box;
    }

    main {
      max-width: 44rem;
      margin: 0 auto;
      padding: 2rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
      border-radius: 12px;
      box-shadow: 0 1px 3px rgb(31 35 40 / 0.06);
    }

    .badge {
      display: inline-block;
      margin-bottom: 0.75rem;
      padding: 0.25rem 0.625rem;
      border-radius: 999px;
      background: var(--_accent-bg);
      color: var(--_accent-text);
      font-size: 0.8125rem;
      font-weight: 600;
    }

    h1 {
      margin: 0 0 0.75rem;
      font-size: 1.5rem;
      line-height: 1.3;
    }

    p {
      margin: 0 0 1rem;
      color: var(--_muted);
      line-height: 1.6;
    }

    section {
      margin-top: 1.25rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--_border);
    }

    h2 {
      margin: 0 0 0.5rem;
      font-size: 1rem;
    }

    ul {
      margin: 0;
      padding-left: 1.25rem;
      color: var(--_muted);
      line-height: 1.7;
    }

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.875em;
      padding: 0.1em 0.35em;
      border-radius: 4px;
      background: #f6f8fa;
      color: var(--_text);
    }

    @container (max-width: 32rem) {
      main {
        padding: 1.25rem;
      }
    }
  `;

  render() {
    return html`
      <main>
        <header>
          <span class="badge">迁移尚未开始 · Starter Skeleton</span>
          <h1>FMK Demo · Open-WC 起点骨架</h1>
          <p>
            当前页面是 <code>main</code> 分支提供的干净 Open-WC（Lit 3 + TypeScript + Vite）起步骨架，暂不包含任何业务代码。
          </p>
        </header>

        <section aria-labelledby="next-steps-heading">
          <h2 id="next-steps-heading">双源迁移指引</h2>
          <ul>
            <li>业务逻辑基准：后续将从 <code>legacy</code> 分支按波次 1:1 迁入工单管理小台业务。</li>
            <li>架构与写法参考：组件基类、样式与状态模式请参考 <code>exemplar</code> 分支的 Open-WC 标杆项目。</li>
            <li>起步命令：请按根目录 <code>README.md</code> 挂载只读 worktree 并安装 <code>frontend-migration-kit</code>。</li>
          </ul>
        </section>
      </main>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-app-shell': DemoAppShell;
  }
}
