# fmk-demo

[`frontend-migration-kit`](https://github.com/Torres7707/frontend-migration-kit)（FMK）的官方配套演练仓库。

本仓库在同一个 Git 仓库里同时提供**干净的 Open-WC 起步新项目**、**React 16 老业务项目**与**Open-WC 标杆新项目**。无需自己准备示例工程，完成一次性环境准备后，直接按 FMK 的 **Skill 主线**即可跑通双源 `React → Open-WC` 迁移流程（详细原理、门禁与排错说明以 [FMK README](https://github.com/Torres7707/frontend-migration-kit#readme) 为准）。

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
├── demo-app/                # main 分支：干净 Open-WC 骨架（AI 助手工作区与所有命令均在此目录执行）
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

## 一次性准备：安装 FMK 套件并提交

以下一次性环境准备命令对应 [FMK README](https://github.com/Torres7707/frontend-migration-kit#readme) 主线步骤 2，全部在 `demo-app/` 根目录执行：

```bash
cd demo-app

# 1) 复制套件（见 FMK README 主线步骤 2）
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
```

---

## 按 Skill 主线跑通双源迁移

### 为什么在 demo 里也要走 Skill，而不是只敲 node

FMK 是 **Agent Skills 套件**：7 个 `/slash` 入口位于 `.github/prompts/`，底层执行手册位于各 `.github/skills/<name>/SKILL.md`。直接敲 `node` 只跑了确定性脚本，会漏掉 Skill 手册里最关键的 AI 动作：

- **`migrate-probe-exemplar`**：脚本跑完后派发只读子代理精读 `goldenSnippets` / `extraSnippets` / `stack.existingAiAssets`，把工程约定补写进 `.migrate/exemplar-playbook.md`（最多 1 页）。
- **`migrate-plan`**：把 `riskyLegacyPackages`、`cycles` 和 `componentReuseMap` 的 `REUSE_CANDIDATE` 契约核验集中向用户确认 3 项，再把拍板结果写回 `.migrate/migration-blueprint.json`（获准行为变更写入 `.parity/allowed-diffs.md`）。
- **`migrate-execute`**：总控自己不直接通读业务源码，循环 `wave-next --json`，每一步派发独立子代理隔离上下文，并强制独立会话裁判执行 `RUN_RECHECK`（严禁同一会话自审）。

### 两种客户端触发方式

以下演练全部在 **`demo-app/`** 作为 AI 助手当前工作区执行，引用同级目录 `../exemplar-ref` 与 `../legacy-ref`。

- **VS Code Copilot Agent**：直接发送 `/migrate-probe-exemplar` 等斜杠命令（或引用 `.github/prompts/<name>.prompt.md`）。
- **Claude Code / Cursor / Codex / Antigravity 等**：直接把对应 `SKILL.md` 路径放进提示词里发给 AI，可复制模板：
  - 探测标杆：`请阅读并严格按 .github/skills/migrate-probe-exemplar/SKILL.md 执行，标杆目录是 ../exemplar-ref`
  - 探测老项目：`请阅读并严格按 .github/skills/migrate-probe-legacy/SKILL.md 执行，老项目目录是 ../legacy-ref`
  - 生成蓝图：`请阅读并严格按 .github/skills/migrate-plan/SKILL.md 生成双源迁移蓝图`
  - 开始迁移：`请阅读并严格按 .github/skills/migrate-execute/SKILL.md 执行迁移`

> 各家 AI 助手界面里点哪里加载 prompt / skill 的具体点击路径未实测；上面的提示词模板或路径直接发给 AI 即可。

7 个斜杠入口与底层 Skill 手册对照：

| 斜杠入口（`.github/prompts/`） | 底层 Skill 手册（`.github/skills/`） | 适用阶段 |
| --- | --- | --- |
| `/migrate-probe-exemplar` | [`.github/skills/migrate-probe-exemplar/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/migrate-probe-exemplar/SKILL.md) | 只读探测标杆新项目 |
| `/migrate-probe-legacy` | [`.github/skills/migrate-probe-legacy/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/migrate-probe-legacy/SKILL.md) | 只读探测老项目与 DAG |
| `/migrate-plan` | [`.github/skills/migrate-plan/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/migrate-plan/SKILL.md) | 生成双源蓝图并集中拍板 |
| `/migrate-execute` | [`.github/skills/migrate-execute/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/migrate-execute/SKILL.md) | 搭底座、逐波次迁移与封板 |
| `/parity-auto` | [`.github/skills/migration-parity/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/migration-parity/SKILL.md) | 已有重构完的项目直接对账修差 |
| `/parity-unblock` | [`.github/skills/parity-unblock/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/parity-unblock/SKILL.md) | 集中清理剩余 `BLOCKED` / `RETRY_LATER` |
| `/parity-preflight` | [`.github/skills/parity-preflight/SKILL.md`](https://github.com/Torres7707/frontend-migration-kit/blob/main/.github/skills/parity-preflight/SKILL.md) | 多栈终检、契约单测与仓库外 E2E 对拍 |

> 以下各步列出的 FMK 脚本输出行来自本仓库实测；AI 子代理精读、拍板对话与编排过程由你所用的 AI 客户端按对应 `SKILL.md` 执行。

---

### 步骤 1：探测标杆新项目（`migrate-probe-exemplar`）

- **工作目录与输入**：`demo-app/`；标杆目录 `../exemplar-ref`（严格只读，不读取 `.env*`）。
- **你在 AI 助手里发什么**：
  - VS Code Copilot Agent：`/migrate-probe-exemplar ../exemplar-ref`
  - 其他客户端：`请阅读并严格按 .github/skills/migrate-probe-exemplar/SKILL.md 执行，标杆目录是 ../exemplar-ref`
- **AI 按 Skill 做什么**：
  1. 运行 `probe-exemplar` 生成 `.migrate/exemplar-profile.json` 与 `.migrate/exemplar-playbook.md`（同时在仓库外本机目录更新「内部名称清单」，绝不复制进提交或报告）。
  2. 派发只读子代理精读 `goldenSnippets`、`extraSnippets` 与 `stack.existingAiAssets`，把工程约定补写进 `.migrate/exemplar-playbook.md`（最多 1 页）：定制基类生命周期/上下文/注入方式、HTTP 封装与全局错误拦截、认证/SSO/Token 的读取位置与 header 名称（不记录值）、高频组件用法与单测写法模板。
  3. 汇报 4 行摘要（技术栈、自定义基类与标签前缀、可继承 AI Skills 数量、Golden 样板数），并提示下一步 `/migrate-probe-legacy`。
- **你要确认/拍板什么（含实测脚本输出）**：
  ```text
  ✅ 标杆新项目探测完成 -> .migrate/exemplar-profile.json & .migrate/exemplar-playbook.md
     技术栈: openwc | 构建: vite | 单测: web-test-runner | 标签前缀: demo-
  ```
  抽看一眼 `.migrate/exemplar-playbook.md`（注意 `exemplar-ref/` 单测用 `@web/test-runner`，而当前 `demo-app/` 骨架用 `Vitest`）。
- **想核对/手动跑时的底层 CLI**：`node .github/skills/migrate-core/scripts/migrate.mjs probe-exemplar --dir ../exemplar-ref`（完整说明见附录）。

### 步骤 2：探测老项目（`migrate-probe-legacy`）

- **工作目录与输入**：`demo-app/`；老项目目录 `../legacy-ref`（严格只读，不读取 `.env*`）。
- **你在 AI 助手里发什么**：
  - VS Code Copilot Agent：`/migrate-probe-legacy ../legacy-ref`
  - 其他客户端：`请阅读并严格按 .github/skills/migrate-probe-legacy/SKILL.md 执行，老项目目录是 ../legacy-ref`
- **AI 按 Skill 做什么**：
  1. 检查 `../legacy-ref` 是否存在，运行 `probe-legacy` 生成全库静态 import 依赖图（DAG）、Wave 0→4 拓扑波次、循环依赖、公共组件复用候选与鉴权画像（同时更新仓库外本机「内部名称清单」）。
  2. 审阅生成的 `.migrate/legacy-summary.md`。
  3. 若老项目本地可启动且你同意，提醒可提前执行一次老分支 P0 黑盒金标准录制（`parity.mjs e2e-run --mode record`）作为动刀前安全网。
  4. 输出精简摘要（规模、波次、循环依赖数、鉴权方式），并提示下一步 `/migrate-plan`。
- **你要确认/拍板什么（含实测脚本输出）**：
  ```text
  ✅ 老项目探测与依赖 DAG 生成完成 -> .migrate/legacy-profile.json & .migrate/legacy-summary.md
     技术栈: react | 文件: 15 | 模块: 9 | 循环依赖: 0
  ```
  确认 `.migrate/legacy-summary.md` 的波次切分符合预期，并决定是否需要先录制可选的老分支 E2E 金标准。
- **想核对/手动跑时的底层 CLI**：`node .github/skills/migrate-core/scripts/migrate.mjs probe-legacy --dir ../legacy-ref`（完整说明见附录）。

### 步骤 3：生成双源迁移蓝图并集中拍板（`migrate-plan`）

- **工作目录与输入**：`demo-app/`（读取前两步产出的 `.migrate/exemplar-profile.json` 与 `.migrate/legacy-profile.json`）。
- **你在 AI 助手里发什么**：
  - VS Code Copilot Agent：`/migrate-plan`
  - 其他客户端：`请阅读并严格按 .github/skills/migrate-plan/SKILL.md 生成双源迁移蓝图`
- **AI 按 Skill 做什么**：
  1. 运行 `plan --mode strict-parity --strategy auto` 生成 `.migrate/migration-blueprint.md` 与 `.migrate/migration-blueprint.json`。
  2. 读取两份蓝图，**一次性集中向你确认 3 项**：
     - `riskyLegacyPackages`：标杆未安装的高风险/独有老依赖（保留兼容 / 替换方案 / 移除）；
     - `cycles`：若存在循环依赖，确认先拆哪个公共接口/常量文件；
     - `componentReuseMap`：标为 `REUSE_CANDIDATE` 的高频公共组件须先完成 `props` / `events` / `slots` 契约核验；仅 `contractVerified === true` 时标为 `REUSE_EXEMPLAR_COMPONENT` 强制复用，否则归入 `MIGRATE_IN_WAVE_3` 自主迁移。
  3. 将你的拍板结果写回 `.migrate/migration-blueprint.json`（获准的行为变更写入 `.parity/allowed-diffs.md`），并提示下一步 `/migrate-execute`。
- **你要确认/拍板什么（含实测脚本输出）**：
  ```text
  ✅ 双源迁移蓝图已生成 -> .migrate/migration-blueprint.md
     路线: react -> openwc | 策略: parallel-branch | 波次模块: 9 | 风险老包: 7
  ```
  一次性拍板 7 项风险老包的处置（如 `moment` → `dayjs`，以及 React 16 / Redux / `react-router-dom` 等栈依赖的替代方案）；本次实测无循环依赖（`0`），若存在 `REUSE_CANDIDATE` 组件则确认其复用或自迁结论。
- **想核对/手动跑时的底层 CLI**：`node .github/skills/migrate-core/scripts/migrate.mjs plan --mode strict-parity --strategy auto`（完整说明见附录）。

### 步骤 4：搭底座、逐波次迁移与独立裁判封板（`migrate-execute`）

- **工作目录与输入**：`demo-app/`（保持 `../legacy-ref` 与 `../exemplar-ref` 全程只读）。
- **你在 AI 助手里发什么**：
  - VS Code Copilot Agent：`/migrate-execute`
  - 其他客户端：`请阅读并严格按 .github/skills/migrate-execute/SKILL.md 执行迁移`
- **AI 按 Skill 做什么**：
  总控自己不直接通读业务源码，严禁 `--no-verify` 或 `git push`，循环运行 `migrate.mjs wave-next --json`，按返回 `action` 派发独立子代理推进：
  - `RUN_BOOTSTRAP`：按 `.github/skills/migrate-execute/references/worker-bootstrap.md` 搭好全绿最小底座（含 `npm install` 与按合并规则继承标杆 `stack.existingAiAssets`）并提交后 `bootstrap-done`；若失败调 `bootstrap-fail`（连续 2 次触发 `BOOTSTRAP_BLOCKED`）。
  - `RUN_MIGRATE_MODULE`：符合条件时先跑 `codemod <module.name>`，再按 `.github/skills/migrate-execute/references/worker-migrate.md` 迁代码与单测并完成 1 模块 = 1 笔原子本地 commit；硬阻塞调 `block-module`（下游依赖自动标 `DEPENDENCY_BLOCKED`）。
  - `RUN_PARITY_VERIFY`：按 `migration-parity` 顺序派发 `worker-audit.md`（零疑点/全等价也先落为 `FIXED`，不得跳过复审）→ 必要时 `worker-fix.md`（修复 + 单测 + 原子 commit → `mark-fixed`，卡住则 `quarantine` 挂入 `RETRY_LATER`）→ **独立裁判** `worker-recheck.md`（`recheck` + `parity.mjs run-tests` 回执 → `mark-verified` 或 `reopen` 打回）。
  - 任一子代理返回 `STATUS: AUTH_BLOCKED` 时立即熔断停机；返回 `ALL_MIGRATED` 时运行 `migrate.mjs report` 与 `parity.mjs report` 并汇报结果。
- **你要留意/拍板什么**：
  - **独立裁判硬红线（严禁同一会话自审 / no same-session fallback）**：在支持子代理或独立进程的客户端（VS Code Copilot `runSubagent`、Claude Code 独立 Task/子代理、Codex 独立子进程/新会话、Cursor 独立 Agent Chat、Antigravity `invoke_subagent`），AI 会按手册派发隔离的裁判子代理；若当前客户端不支持独立裁判上下文，AI 会在 `RUN_RECHECK` 处暂停并列出待复审模块清单，你必须**另开一个全新会话**让它按 `.github/skills/migration-parity/references/worker-recheck.md` 完成复审。
  - **上下文满时新会话无损续跑**：长波次逼近上下文上限时，AI 会在当前模块落盘后提示你另开新会话，重发 `/migrate-execute`（或对应 Skill 提示词）即可从 `.migrate/state.json` 与 `.parity/state.json` 断点续跑。
  - **独立对账与收官 Skill**：
    - 已有重构完的项目只想独立对账修差：发 `/parity-auto`（`.github/skills/migration-parity/SKILL.md`），同样强制独立会话裁判，零疑点也须裁判通过才能封板。
    - `ALL_MIGRATED` 后若仍有 `BLOCKED` / `RETRY_LATER` 模块：发 `/parity-unblock`（`.github/skills/parity-unblock/SKILL.md`）按队列自动清障。
    - 提测前终检：发 `/parity-preflight`（`.github/skills/parity-preflight/SKILL.md`）扫多栈运行时反模式（本仓库可用 `--stack openwc`）、补第 3/2 层契约单测，并跑仓库外 `../parity-e2e` Playwright 黑盒对拍。
- **想核对/手动跑时的底层 CLI**：`node .github/skills/migrate-core/scripts/migrate.mjs wave-next --json`（完整单步命令见附录）。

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

---

## 附录：手动 / 核对用 CLI

> **警告**：只跑下方 `node` 命令仅执行了确定性脚本，**不会**自动完成 `goldenSnippets` / `extraSnippets` / `stack.existingAiAssets` 精读补写 `.migrate/exemplar-playbook.md`、风险老包与 `REUSE_CANDIDATE` 拍板写回 `.migrate/migration-blueprint.json`，以及 Skill 规定的每模块独立子代理上下文隔离与独立裁判编排。正式演练请走上方 Skill 主线。

以下命令全部在 `demo-app/` 根目录执行，CLI 路径前缀统一为 `node .github/skills/migrate-core/scripts/`：

1. **双源探测与蓝图**：
   ```bash
   node .github/skills/migrate-core/scripts/migrate.mjs probe-exemplar --dir ../exemplar-ref
   node .github/skills/migrate-core/scripts/migrate.mjs probe-legacy --dir ../legacy-ref
   node .github/skills/migrate-core/scripts/migrate.mjs plan --mode strict-parity --strategy auto
   ```
2. **底座验收与登记**：
   运行 `npm run typecheck && npm test && npm run build` 确认骨架全绿并保持工作区干净后，执行：
   ```bash
   node .github/skills/migrate-core/scripts/migrate.mjs bootstrap-done
   ```
3. **领波次与迁移模块**：
   - `migrate.mjs wave-next --json` 获取下一个待迁移模块。
   - `migrate.mjs start-migrate <module>` 开始迁移（符合条件时可先跑 `migrate.mjs codemod <module>`）。
   - 参考 `../legacy-ref` 的业务逻辑与 `../exemplar-ref` 的 Open-WC 写法完成实现和单测，显式 `git add` → `migrate.mjs guard-commit` → `git commit` → `migrate.mjs mark-migrated <module>`。
4. **AST 对账、修复与独立裁判封板**：
   - **修复侧**：`parity.mjs audit <module>` → 写入诊断 JSON → `parity.mjs diagnose <module> --input <file>` → `parity.mjs verify-diagnosis <module>` → `parity.mjs start-fix <module>` → 1:1 修复、显式 `git add`、`guard-commit`、`git commit` → `parity.mjs run-tests <module> --cmd 'npx vitest related --run <files...>'` → `parity.mjs mark-fixed <module>`。
   - **独立裁判侧（必须另开独立会话或子代理，严禁同一会话自审）**：`parity.mjs recheck <module>` → `parity.mjs run-tests <module> --cmd 'npx vitest related --run <files...>'` → `parity.mjs mark-verified <module>`（若发现偏差用 `parity.mjs reopen <module> --reason '<原因>'` 打回）。
5. **收官与终检**：
   循环至 `wave-next` 返回 `ALL_MIGRATED` 后，依次运行：
   ```bash
   node .github/skills/migrate-core/scripts/parity.mjs verify-map
   node .github/skills/migrate-core/scripts/parity.mjs verify-map --strict-new
   node .github/skills/migrate-core/scripts/migrate.mjs report
   node .github/skills/migrate-core/scripts/parity.mjs report
   node .github/skills/migrate-core/scripts/parity.mjs preflight --stack openwc
   ```

完整参数与异常态说明请查阅 [FMK README](https://github.com/Torres7707/frontend-migration-kit#readme)。

## License

[MIT](./LICENSE)
