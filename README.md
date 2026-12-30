<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-hero-zh-dark.webp">
  <img src="docs/assets/perrylink-dsh-kit-hero-zh-light.webp" width="100%" alt="perrylink-dsh-kit：家族的一条命令安装器 —— plugins.txt 记录 95 个 spec（87 active + 8 frozen），名册共 98 个仓库、6 个退役包被排除；两种安装器读同一份名单，node scripts/check-parity.mjs 把 README 的 87/8/95/98 与 9 张兄弟家族表钉在名单上">
</picture>

# perrylink-dsh-kit

[English](README-en.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

</div>

[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-kit)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-kit?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-kit?ref=badge)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-kit/ci.yml?branch=main)](https://github.com/PerryLink/dsh-kit/actions)

**为积极维护的 PerryLink DeepSeek Harness 插件准备的一条命令安装包，同时把冻结插件保留为可安装。**

[perrylink-dsh-kit](https://github.com/PerryLink/dsh-kit) 是 [PerryLink 全家桶 DSH 插件家族](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md) 的安装器与主线名册——三级标准与检查、指南、开发者工具链、运行时插件、53 项检查器的合规套件、领域运营、目录，以及独立的 Phocinae 决策线。每个插件都带完整的 `dsh.bundle` manifest、五语文档、CI 与 npm 发布。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-flow-v5-dark.svg">
  <img src="docs/assets/perrylink-dsh-kit-flow-v5-light.svg" width="100%" alt="perrylink-dsh-kit 结构图：family.txt（117 个安装 spec）与 data/repos.json（98 个 PerryLink 仓库）汇成 plugins.txt；install-all.sh 与 install-all.ps1 读取名册并调用 dsh plugin add；node scripts/check-parity.mjs 门禁 9 张兄弟家族表、README 的 87/8/95/98 与两种安装器，npm run build:market 写出 DSH plugin-market format 1 的 market/index.json">
</picture>

*结构：family.txt + data/repos.json → plugins.txt → install-all → dsh plugin add → 门禁。图中的标注都是真实文件名、脚本名与命令，因此一张图能服务全部五种语言。*


## 按任务安装

不必装 41 个起步包；按任务选一个精选包（每包 3-8 个成员）：

| 包 | 成员数 | 安装 |
|---|---:|---|
| 办公与文档 | 8 | ./install-all.sh --pack office |
| 法务与合同 | 7 | ./install-all.sh --pack legal |
| 财务与对账 | 7 | ./install-all.sh --pack finance |
| 招投标 | 8 | ./install-all.sh --pack tender |
| 科研与文献 | 8 | ./install-all.sh --pack research |
| 合规抽查 | 8 | ./install-all.sh --pack compliance |
| 外贸与关务 | 8 | ./install-all.sh --pack foreign-trade |
| 插件开发 | 8 | ./install-all.sh --pack dev |

`./install-all.sh --list-packs` 可列出 id；默认与 `--include-checkers` 行为不变。

## 快速开始

![perrylink-dsh-kit：node scripts/check-parity.mjs --json 的历史录像（2026-11-21）——画面中的计数已过期，当前数字以门禁从 plugins.txt 打印的结果为准](docs/assets/perrylink-dsh-kit-demo.gif)

*动图：node scripts/check-parity.mjs --json 于 2026-11-21 的历史录像。名册此后已变化；当前数字以门禁从 plugins.txt 打印的结果为准（真实 stdout；人读摘要行印在 JSON 之前）。*

选一个 profile（例如 `web`），然后安装全部：

```sh
# Linux / macOS
./install-all.sh web

# Windows PowerShell
.\install-all.ps1 -Profile web
```

或单独安装插件：

```sh
dsh plugin --profile web add dsh-checkpoint-rewind   # /rewind equivalent
dsh plugin --profile web add dsh-permission-rules    # allow/deny/ask rules
dsh plugin --profile web add dsh-output-styles       # outputStyles equivalent
```

## 内容一览（精选亮点——安装器覆盖 41 个 npm spec，外加 54 个可选（共 95 个））

下面亮点中有两个是**退役**、一个是**冻结**。它们仍被列出、仍可安装，因为已经有人在用：🧊 **FROZEN** 意味着不再新增功能、只修真正的故障，🚫 **RETIRED** 意味着宿主现在已原生实现该功能、包已退役（不再发布新版本）——退役包**不在** `plugins.txt` 中，因此全新安装永远不会把它们拉进来。

### Claude Code 对齐三件套

| 插件 | 一句话简介 |
|---|---|
| [dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind) | 每次变更前先做 Git 优先的快照，支持会话分叉、一键 `/rewind` 恢复 |
| [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) | 声明式 allow/deny/ask 权限规则，带审计、dry-run 与热重载 |
| [dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) | 运行时可切换的模型输出风格，按会话持久化 |

### 记忆、agent 与工作流

| 插件 | 一句话简介 | 状态 |
|---|---|---|
| [dsh-memento](https://github.com/PerryLink/dsh-memento) | 经审批门禁的跨会话记忆：`ctx.memory` + SQLite + `memory` 工具 | |
| [dsh-background-agents](https://github.com/PerryLink/dsh-background-agents) | 持久的后台子 agent：侧栏进度、消息传递、中断 | 🚫 **RETIRED** —— 宿主已内置原生可续接子 agent |
| [dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck) | 工程纪律守卫：需求质询、测试门禁、对抗式评审 | |
| [dsh-auto-review](https://github.com/PerryLink/dsh-auto-review) | 审批链上的第二模型自动审查，fail-closed | |

### 开发者与安全工具

| 插件 | 一句话简介 |
|---|---|
| [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel) | 只读 MCP 运行时面板：`/mcp` + 设置页签 |
| [dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions) | LSP 诊断、格式化、补全、代码操作、重命名 |
| [dsh-github-bot](https://github.com/PerryLink/dsh-github-bot) | GitHub PR/issue 集成；每次写入都需人工审批 |
| [dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) | 安全审计技能包：密钥扫描、依赖与供应链审查 |

### 体验与迁移

| 插件 | 一句话简介 | 状态 |
|---|---|---|
| [dsh-session-pin](https://github.com/PerryLink/dsh-session-pin) | 在 Web 侧栏固定会话，并保持持久排序 | 🚫 **RETIRED** —— 宿主已原生提供会话固定 |
| [dsh-composer-history](https://github.com/PerryLink/dsh-composer-history) | Web 输入框的终端式输入历史：方向键、Ctrl+R | |
| [dsh-primer](https://github.com/PerryLink/dsh-primer) | 作为按需 agent 技能的插件开发知识库 | |
| [dsh-claude-move](https://github.com/PerryLink/dsh-claude-move) | 把 Claude Code 的会话、记忆、技能与 CLAUDE.md 迁移进 DSH | 🧊 FROZEN — 见仓库 README |

## 说明

- 被安装的集合是 [`plugins.txt`](plugins.txt)——每行一个 npm spec，也是名册唯一被写下的地方。两个安装器都读它，`node scripts/check-parity.mjs` 把它们与页面上每一个计数都锁到它。
- **退役包不在 `plugins.txt` 中**，因此全新安装永远不会拉入它们；若有人把它们加回去，门禁会失败。六个退役名称及其原因列在该文件自身的头部注释里。
- **冻结包在 `plugins.txt` 中**且会被安装；其行尾的 `# 🧊 FROZEN` 注释用于标记，两个安装器在调用 `dsh plugin add` 前都会剥掉该注释。
- 安装脚本是**幂等**的——可以安全地重复运行。
- `dsh-security-pack` 从 npm 安装。
- 版本跟随最新的 npm 发布；如果需要可复现性，请按插件锁定具体版本。
- 已弃用名称不会被安装：`dsh-background-agents`、`dsh-session-pin` 与 `dsh-team-rooms`（宿主现已原生实现这三者），以及 `dsh-plugin-upgrade-015` 及其更早名称 `dsh-plugin-upgrade-rc1`（已被 `dsh-codemod` 取代，后者把每条走廊都装进一个包）。它们仍留在 npm 上，供已经安装过的人使用。
- 运行时基线：适配 DeepSeek Harness `0.4.0-rc.1` 与 `0.4.1-alpha.1`（PTC 默认模式），Node `^24.22.3 || >=26.13.1`。
- 许可证：Apache-2.0（与插件家族一致）。

## 个人插件索引

[`market/index.json`](market/index.json) 是由本名册生成的 [DSH plugin-market format 1](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md) 索引。它只列出 PerryLink 的包，发布在 `https://perrylink.github.io/dsh-kit/index.json`；在 DSH 的 **Plugins → Discover → Add index source** 下添加它。它独立于任何官方或社区市场，也不替代安装器。

```sh
npm ci
npm run build:market   # regenerate from plugins.txt + family.txt (reads npm)
npm run check:market   # offline format/coverage checks
npm run test:market    # offline generator fixtures
```

客户端支持（包括 dsh-Go/dsh-TUI 的限制）、denylist 与展示 overlay 见 [`market/README.md`](market/README.md)。

## 目录快照

[`data/catalog.json`](data/catalog.json) 是供 [dsh-plugin-portal](https://github.com/PerryLink/dsh-plugin-portal) 渲染的搜索目录。该文件由脚本生成，切勿手工编辑：

```sh
node scripts/gen-catalog.mjs          # write perrylink-dsh-kit/data/catalog.json + the portal copy
node scripts/gen-catalog.mjs --check  # compare without writing (timestamp-only fields ignored)
```

生成器读取 [`data/family.json`](data/family.json) 并纳入所有 `active` 仓库；`frozen` / `retired` 以及外部条目保留在家族清单中。它会从各本地检出派生 `tools`、`readmeLines` 与 `updatedAt`，相对本仓库解析兄弟工作区路径，并在名册、工作区或某个检出缺失时按缺失路径报错。portal 的门禁会重新运行自洽性检查并断言两份副本完全一致。

## 反馈

问题与功能请求：在对应的插件仓库里提，或者在[官方 DeepSeek Harness Discussions](https://github.com/deepseek-ai/deepseek-harness/discussions) 上讨论整个家族（类别 “Show Your Plugins!”）。


## PerryLink DSH 插件家族

本项目是 [PerryLink](https://github.com/PerryLink) 的 DeepSeek Harness 插件家族的一部分。家族分三层——标准/指南、开发者工具链、运行时/领域插件——外加 Phocinae 决策线；逐组完整索引见 [FAMILY.md](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md)。安装名册默认折叠在下方，让每份 README 都保持简短首屏；展开即可看到每一行及其状态。

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-catalog](https://github.com/PerryLink/dsh-catalog)** |  |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** |  |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-plugin-certification](https://github.com/PerryLink/dsh-plugin-certification)** |  |
| **[dsh-plugin-portal](https://github.com/PerryLink/dsh-plugin-portal)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## 不在安装名册中

有两个表面仅存在于目录中，按名称安装，并刻意不在 `plugins.txt` / `family.txt` 中（因此 `install-all` 不会安装它们）：

- **`dsh-translate` 0.3.2** —— 在你自己的模型路由上做整页 Web GUI 翻译；代码、路径、命令、标识符与产品名保持原样。`dsh plugin --profile <name> add dsh-translate`。
- **研究套件** —— 13 个证据、引用、系统综述、稿件与报告包；`dsh plugin --profile <name> add dsh-research-pack`。


## 信任套件（Trust Suite）

[`suites/trust/`](suites/trust/README.md) 将审查与审计栈整合为单一安装入口：`dsh-auto-review`、`dsh-permission-rules`、`dsh-audit-log` 与 `dsh-review-inbox`。截至 2026-12-19，四者均已发布至 npm（`dsh-audit-log@0.3.1`、`dsh-review-inbox@0.2.1`），安装器现已统一使用 npm spec。新发布的 `dsh-fin-statement`、`dsh-insurance-claim`、`dsh-sanctions` 以及五个工作台目前暂在 95-spec 主线名册之外，后续名册修订时可按需纳入。首批精选清单见 [`market/official-ready/`](market/official-ready/README.md)。


## 兼容性覆盖

[HCB](https://github.com/PerryLink/dsh-hcb) 0.15.0 记录 **143 行——129 项已检查 + 14 项已实测**——即完整的 112 包家族名册（34 个主线默认 + 53 个可选 + 10 个仅目录 + 15 个领域）加上 31 个外部插件——并记录 **3 条 FLOW `manual`** 与 **gate 2 受阻 · 31 条 review · 108 条 pilot · 2 条 `production-candidate`**（`dsh-auto-review` 与 `dsh-plugin-guide` 是仅有的两个 PC；14 行已在 host 0.2.2-rc.3 上通过真实 G0–G3 启动测试，其余 129 行为 checked），检查器**在 `dsh-standards@1.7.0` 上 143/143 行通过**。CI 可以调用 `PerryLink/dsh-hcb-action@main`。

另有一层运行时数据：**166 行 / 1,131 个证据文件**（0.3.0-rc.2 83 行 + 0.3.0-rc.3 83 行；runtime latestHost=0.3.0-rc.3），不改写 143 行声明矩阵。
