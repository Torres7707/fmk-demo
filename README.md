# fmk-demo

[`frontend-migration-kit`](https://github.com/Torres7707/frontend-migration-kit)（FMK）的官方配套演练仓库。

本仓库在同一个 Git 仓库里同时提供**干净的 Open-WC 起步新项目**、**React 16 老业务项目**与**Open-WC 标杆新项目**。无需自己准备示例工程，直接照抄下方命令即可跑通双源 `React → Open-WC` 迁移流程（详细原理、门禁与排错说明以 [FMK README](https://github.com/Torres7707/frontend-migration-kit#readme) 为准）。

---

## 三条长期分支

| 分支 | 包名 | 技术栈与定位 | 业务内容 |
| --- | --- | --- | --- |
| `main` | `@fmk-demo/ticket-desk-app` | Open-WC / Lit 3 + `@lit/context` + `dayjs` + TypeScript + Vite + Vitest；**迁移起点**（仅含 `<demo-app-shell>` 占位壳） | 无业务代码、无 `.github/skills` |
| `legacy` | `@fmk-demo/ticket-desk-legacy` | React 16 + Redux + `react-router-dom` v5 + `moment` + Webpack 5 + Jest；**业务逻辑基准** | 工单管理小台（Ticket Desk） |
| `exemplar` | `@fmk-demo/notice-board-exemplar` | Open-WC / Lit 3 + `@lit/context` + `dayjs` + TypeScript + Vite + `@web/test-runner`；**架构与写法标杆** | 团队公告板（Notice Board，与工单不同源） |

> 本仓库故意**不预装** `.github/skills` 等 FMK 套件文件，演练时按下方步骤从 `frontend-migration-kit` 复制安装到 `main`。

---

## 推荐目录摆放

将目标新项目、两个只读参考 worktree 与 FMK 套件仓库同级并排放在同一工作目录下：

```text
workspace/
├── demo-app/                # main 分支：干净 Open-WC 骨架（所有 CLI 都在此目录执行）
├── legacy-ref/              # legacy 分支：只读 worktree（老业务基准）
├── exemplar-ref/            # exemplar 分支：只读 worktree（Open-WC 标杆）
└── frontend-migration-kit/  # FMK 套件仓库（提供 .github/、.vscode/ 与 .parity/ 模板）
```

---

## 准备环境与参考目录

```bash
git clone https://github.com/Torres7707/fmk-demo.git demo-app
git clone https://github.com/Torres7707/frontend-migration-kit.git frontend-migration-kit

# 若使用浅克隆或 --single-branch，请先拉取另外两条分支：
# git -C ./demo-app fetch origin legacy exemplar

git -C ./demo-app worktree add ../legacy-ref legacy
git -C ./demo-app worktree add ../exemplar-ref exemplar
```

> `legacy-ref/` 与 `exemplar-ref/` 为只读参考目录，迁移全程不要修改其中的代码，也不要把它们建在 `demo-app/` 内部。

---

## 安装套件与 3 分钟轻路径

以下命令对应 [FMK README 步骤 2–3](https://github.com/Torres7707/frontend-migration-kit#步骤-2把套件装进目标新项目)，全部在 `demo-app/` 根目录执行：

```bash
cd demo-app

# 1) 复制套件（详见 FMK README 步骤 2）
mkdir -p .github .vscode .parity
cp -R ../frontend-migration-kit/.github/. .github/
cp ../frontend-migration-kit/.vscode/settings.migration.example.json .vscode/settings.migration.example.json
cp .vscode/settings.migration.example.json .vscode/settings.json
cp ../frontend-migration-kit/.parity/allowed-diffs.example.md .parity/allowed-diffs.example.md

# 2) 追加精细 .gitignore（保留 .parity/allowed-diffs.md、SUMMARY.md、config.json，忽略过程产物与内部名称清单）
cat >> .gitignore <<'EOF'
.migrate/tmp-*
.migrate/dependency-dag.json
.migrate/*-profile.json
.migrate/migration-blueprint.json
.migrate/state.json
.migrate/history.jsonl
.parity/*-audit.md
.parity/*-diagnosis.md
.parity/*-recheck.md
.parity/e2e-report.md
.parity/preflight-report.md
.parity/e2e-auth-profile.json
.parity/tmp-*
.parity/snapshots/
.parity/diagnosis/
.parity/quarantine/
.parity/har/
.parity/golden/
.parity/auth.json
.parity/auth-session.json
.neutrality-terms.local.json
neutrality-terms.json
neutrality-terms.state.json
EOF

# 3) 显式暂存（严禁 git add . / git add -A），提交前跑清单守卫 guard-commit
git add .gitignore .github .vscode .parity/allowed-diffs.example.md
node .github/skills/migrate-core/scripts/migrate.mjs guard-commit
git commit -m 'chore: install frontend-migration-kit skills'

# 4) 安装依赖（确保本地 node_modules/typescript 可用）
npm install

# 5) 探测标杆与老项目并生成双源迁移蓝图（详见 FMK README 步骤 3）
node .github/skills/migrate-core/scripts/migrate.mjs probe-exemplar --dir ../exemplar-ref
node .github/skills/migrate-core/scripts/migrate.mjs probe-legacy --dir ../legacy-ref
node .github/skills/migrate-core/scripts/migrate.mjs plan --mode strict-parity --strategy auto
```

跑完后打开 `.migrate/migration-blueprint.md`，确认蓝图列出的高风险老包替换方案（如 `moment` → `dayjs`）。

---

## 后续迁移主线指引

完成蓝图规划后，按 [FMK README 步骤 4–8](https://github.com/Torres7707/frontend-migration-kit#步骤-4搭好新底座并登记) 循环推进：

1. **底座验收与登记（[步骤 4](https://github.com/Torres7707/frontend-migration-kit#步骤-4搭好新底座并登记)）**：
   运行 `npm run typecheck && npm test && npm run build` 确认骨架全绿并保持工作区干净后，执行 `node .github/skills/migrate-core/scripts/migrate.mjs bootstrap-done`。
2. **领波次与迁移模块（[步骤 5](https://github.com/Torres7707/frontend-migration-kit#步骤-5迁移第一个模块)）**：
   - `migrate.mjs wave-next --json` 获取下一个待迁移模块。
   - `migrate.mjs start-migrate <module>` 开始迁移（Wave 0 纯逻辑模块可先尝试 `migrate.mjs codemod <module>`）。
   - 参考 `../legacy-ref` 的业务逻辑与 `../exemplar-ref` 的 Open-WC 写法完成实现和单测，显式 `git add` → `migrate.mjs guard-commit` → `git commit` → `migrate.mjs mark-migrated <module>`。
3. **AST 对账、修复与独立裁判封板（[步骤 6](https://github.com/Torres7707/frontend-migration-kit#步骤-6对账--修复--独立裁判封板)）**：
   - **修复侧**：`parity.mjs audit <module>` → 写入诊断 JSON → `parity.mjs diagnose <module> --input <file>` → `parity.mjs verify-diagnosis <module>` → `parity.mjs start-fix <module>` → 1:1 修复、显式 `git add`、`guard-commit`、`git commit` → `parity.mjs run-tests <module> --cmd 'npx vitest related --run <files...>'` → `parity.mjs mark-fixed <module>`。
   - **独立裁判侧（必须另开独立会话或子代理，严禁同一会话自审）**：`parity.mjs recheck <module>` → `parity.mjs run-tests <module> --cmd 'npx vitest related --run <files...>'` → `parity.mjs mark-verified <module>`（若发现偏差用 `parity.mjs reopen <module> --reason '<原因>'` 打回）。
4. **收官与终检（[步骤 7–8](https://github.com/Torres7707/frontend-migration-kit#步骤-7循环到全部完成)）**：
   循环至 `wave-next` 返回 `ALL_MIGRATED` 后，依次运行 `parity.mjs verify-map`（及 `--strict-new`）、`migrate.mjs report`、`parity.mjs report` 与 `parity.mjs preflight --stack openwc`。

> 所有 CLI 路径前缀均为 `node .github/skills/migrate-core/scripts/`。完整参数与异常态说明请直接查阅 [FMK README](https://github.com/Torres7707/frontend-migration-kit#readme)。

---

## 三条分支单测工具差异

| 分支 | 单测方案 | 说明 |
| --- | --- | --- |
| `main` | `Vitest` + `happy-dom` | `vite.config.ts` 已预置 `include: ['src/**/*.{test,spec}.{ts,tsx}']`，安装 FMK 后开箱避开套件自带的 `.github/skills/migrate-core/scripts/parity-e2e.spec.ts` |
| `exemplar` | `@web/test-runner` + `@open-wc/testing` | 演示 Open-WC 标杆项目常见的真实浏览器测试跑法 |
| `legacy` | `Jest` + `babel-jest` | 对应老分支 React 16 + Redux 的经典单测环境 |

### `main` 骨架本地自检

```bash
npm install
npm run typecheck
npm test
npm run build
```

## License

[MIT](./LICENSE)
