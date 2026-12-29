<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-hero-en-dark.webp">
  <img src="docs/assets/perrylink-dsh-kit-hero-en-light.webp" width="100%" alt="perrylink-dsh-kit: one-command installer for the family — plugins.txt holds 95 specs (87 active + 8 frozen), the roster is 98 repos with 6 retired excluded, both installers read the same list, and node scripts/check-parity.mjs pins README 87/8/95/98 and 9 sibling family tables to it">
</picture>

# perrylink-dsh-kit

[English](README-en.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

</div>

[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-kit)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-kit?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-kit?ref=badge)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-kit/ci.yml?branch=main)](https://github.com/PerryLink/dsh-kit/actions)

**One-command starter pack for the actively maintained PerryLink DeepSeek Harness plugins, plus frozen ones kept installable.**

[perrylink-dsh-kit](https://github.com/PerryLink/dsh-kit) is the installer and mainline roster of [PerryLink's full DSH plugin family](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md) — three-level standards and checks, guides, the developer toolchain, runtime plugins, the 53-checker compliance suite, domain operations, catalogs, and the separate Phocinae decision line. Each plugin ships with a complete `dsh.bundle` manifest, five-language docs, CI, and npm publishing.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-flow-v5-dark.svg">
  <img src="docs/assets/perrylink-dsh-kit-flow-v5-light.svg" width="100%" alt="Structure diagram for perrylink-dsh-kit: family.txt (117 install specs) and data/repos.json (98 PerryLink repos) feed plugins.txt; install-all.sh and install-all.ps1 read that roster and call dsh plugin add; node scripts/check-parity.mjs gates 9 sibling family tables, the README numbers 87/8/95/98 and both installers, while npm run build:market writes market/index.json in DSH plugin-market format 1">
</picture>

*Structure: family.txt + data/repos.json → plugins.txt → install-all → dsh plugin add → gate. Labels inside the diagram are real file names, script names and commands, so one picture serves all five languages.*


## Install by task

Pick one pack instead of the 41-package starter (3-8 members each):

| Pack | Members | Install |
|---|---:|---|
| Office & Documents | 8 | ./install-all.sh --pack office |
| Legal & Contracts | 7 | ./install-all.sh --pack legal |
| Finance & Reconciliation | 7 | ./install-all.sh --pack finance |
| Tender & Bidding | 8 | ./install-all.sh --pack tender |
| Research & Literature | 8 | ./install-all.sh --pack research |
| Compliance Sampling | 8 | ./install-all.sh --pack compliance |
| Foreign Trade & Customs | 8 | ./install-all.sh --pack foreign-trade |
| Plugin Development | 8 | ./install-all.sh --pack dev |

Use `./install-all.sh --list-packs` to list ids. The default and `--include-checkers` behavior is unchanged.

## Quick start

![perrylink-dsh-kit: a historical terminal recording (2026-11-21) of node scripts/check-parity.mjs --json — the counts it shows have moved on; the current numbers are the ones the gate prints from plugins.txt](docs/assets/perrylink-dsh-kit-demo.gif)

*Animated: a historical recording of node scripts/check-parity.mjs --json from 2026-11-21. The roster has changed since; the current counts are whatever the gate prints from plugins.txt (real stdout; the human summary lines are printed before the JSON).*

Pick a profile (e.g. `web`), then install everything:

```sh
# Linux / macOS
./install-all.sh web

# Windows PowerShell
.\install-all.ps1 -Profile web
```

Or install individual plugins:

```sh
dsh plugin --profile web add dsh-checkpoint-rewind   # /rewind equivalent
dsh plugin --profile web add dsh-permission-rules    # allow/deny/ask rules
dsh plugin --profile web add dsh-output-styles       # outputStyles equivalent
```

## What's inside (curated highlights — the installers cover 41 npm specs by default, plus 54 opt-in (95 total); the all-in-one 53-checker pack is opt-in)

Two of the highlights below are **retired** and one is **frozen**. They all stay listed, and stay
installable, because people already run them: 🧊 **FROZEN** means no new features and only a real breakage gets fixed, 🚫 **RETIRED**
means the host now does this natively and the package is retired (no new releases) — retired packages are **not** in
`plugins.txt`, so a fresh install never pulls them in.

### The Claude Code parity trio

| Plugin | One-liner |
|---|---|
| [dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind) | Git-first snapshots before every mutation, session forks, one-shot `/rewind` restore |
| [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) | Declarative allow/deny/ask permission rules with audit, dry-run and hot reload |
| [dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) | Runtime-switchable model output styles with per-session persistence |

### Memory, agents & workflow

| Plugin | One-liner | Status |
|---|---|---|
| [dsh-memento](https://github.com/PerryLink/dsh-memento) | Approval-gated cross-session memory: `ctx.memory` + SQLite + `memory` tool | |
| [dsh-background-agents](https://github.com/PerryLink/dsh-background-agents) | Durable background child agents: sidebar progress, messaging, interrupt | 🚫 **RETIRED** — the host ships native continuable subagents |
| [dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck) | Engineering-discipline guard: requirements grill, test gates, adversary review | |
| [dsh-auto-review](https://github.com/PerryLink/dsh-auto-review) | Second-model auto-review on the approval chain, fail-closed | |

### Developer & safety tools

| Plugin | One-liner |
|---|---|
| [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel) | Read-only MCP runtime panel: `/mcp` + Settings tab |
| [dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions) | LSP diagnostics, formatting, completion, code actions, rename |
| [dsh-github-bot](https://github.com/PerryLink/dsh-github-bot) | GitHub PR/issue integration; every write gated by human approval |
| [dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) | Security-audit skill pack: secret scan, dependency and supply-chain review |

### UX & migration

| Plugin | One-liner | Status |
|---|---|---|
| [dsh-session-pin](https://github.com/PerryLink/dsh-session-pin) | Pin sessions in the Web sidebar with durable ordering | 🚫 **RETIRED** — the host ships session pinning natively |
| [dsh-composer-history](https://github.com/PerryLink/dsh-composer-history) | Terminal-style input history for the web composer: arrows, Ctrl+R | |
| [dsh-primer](https://github.com/PerryLink/dsh-primer) | Plugin-development knowledge base as an on-demand agent skill | |
| [dsh-claude-move](https://github.com/PerryLink/dsh-claude-move) | Migrate Claude Code sessions, memory, skills and CLAUDE.md into DSH | 🧊 FROZEN — see the repo README |

## Notes

- The installed set is [`plugins.txt`](plugins.txt) — one npm spec per line, and the only place the roster is written down. Both installers read it, and `node scripts/check-parity.mjs` holds them and every count on this page to it.
- **Retired packages are not in `plugins.txt`**, so a fresh install never pulls one in, and the gate fails if one is added back. The six retired names, and why, are listed in the file's own header comment.
- **Frozen packages are in `plugins.txt`** and are installed; a trailing `# 🧊 FROZEN` comment on their line marks them, and both installers strip that comment before calling `dsh plugin add`.
- Install scripts are **idempotent** — safe to re-run.
- `dsh-security-pack` installs from npm.
- Versions track the latest npm releases; pin a specific version per plugin if you need reproducibility.
- Deprecated names are not installed: `dsh-background-agents`, `dsh-session-pin` and `dsh-team-rooms` (the host implements all three natively now), and `dsh-plugin-upgrade-015` plus its earlier name `dsh-plugin-upgrade-rc1` (superseded by `dsh-codemod`, which carries every corridor in one package). They stay on npm for anyone who already installed them.
- License: Apache-2.0 (matching the plugin family).

## Personal plugin index

[`market/index.json`](market/index.json) is a [DSH plugin-market format 1](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md) index generated from this roster. It only lists PerryLink packages and is published at `https://perrylink.github.io/dsh-kit/index.json`; add it under **Plugins → Discover → Add index source** in DSH. It is independent from any official or community market and does not replace the installers.

```sh
npm ci
npm run build:market   # regenerate from plugins.txt + family.txt (reads npm)
npm run check:market   # offline format/coverage checks
npm run test:market    # offline generator fixtures
```

See [`market/README.md`](market/README.md) for client support (including dsh-Go/dsh-TUI limits), the denylist, and the display overlay.

## Catalog snapshot

[`data/catalog.json`](data/catalog.json) is the search catalogue rendered by [dsh-plugin-portal](https://github.com/PerryLink/dsh-plugin-portal). It is generated, never hand-edited:

```sh
node scripts/gen-catalog.mjs          # write perrylink-dsh-kit/data/catalog.json + the portal copy
node scripts/gen-catalog.mjs --check  # compare without writing (timestamp-only fields ignored)
```

The generator reads [`data/family.json`](data/family.json) and includes every `active` repository; `frozen` / `retired` and external entries stay in the family inventory. It derives `tools`, `readmeLines` and `updatedAt` from each checkout, resolves the sibling workspace relative to this repo, and fails with the missing path when the roster, workspace or a checkout is absent. The portal's gate re-runs the self-consistency checks and asserts both copies are identical.

## Feedback

Issues and feature requests: open them on the individual plugin repo, or discuss the whole family on the [official DeepSeek Harness Discussions](https://github.com/deepseek-ai/deepseek-harness/discussions) (category "Show Your Plugins!").


## PerryLink DSH Plugin Family

This project is part of the DeepSeek Harness plugin family from [PerryLink](https://github.com/PerryLink). The family has three layers — standards/guides, developer toolchain, runtime/domain plugins — plus the Phocinae decision line; the full group-by-group index is [FAMILY.md](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md). The install roster stays collapsed below so every README keeps a short first screen; expand it to see every row and its status.

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-catalog](https://github.com/PerryLink/dsh-catalog)** |  |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Not in the install roster

Two surfaces are catalog-only, installed by name and deliberately absent from `plugins.txt` / `family.txt`
(so `install-all` does not install them):

- **`dsh-translate` 0.3.2** — full-page web-GUI translation on your own model route; code, paths, commands,
  identifiers and product names stay verbatim. `dsh plugin --profile <name> add dsh-translate`.
- **The research suite** — 13 evidence, citation, systematic-review, manuscript and report packages;
  `dsh plugin --profile <name> add dsh-research-pack`.


## Trust Suite

[`suites/trust/`](suites/trust/README.md) installs the review-and-audit stack as one entry point: `dsh-auto-review`, `dsh-permission-rules`, `dsh-audit-log` and `dsh-review-inbox`. All four are on npm as of 2026-12-19 (`dsh-audit-log@0.3.1`, `dsh-review-inbox@0.2.1`), and the installer now uses npm specs. Newly published `dsh-fin-statement`, `dsh-insurance-claim`, `dsh-sanctions` and the five workbenches are outside the 95-spec mainline roster for now; they can be added in a future roster revision. For a curated first-wave list, see [`market/official-ready/`](market/official-ready/README.md).


## Compatibility coverage

[HCB](https://github.com/PerryLink/dsh-hcb) 0.15.0 records **143 rows — 129 checked + 14 tested** — the full 112-package family roster (34 mainline-default + 53 opt-in + 10 catalog-only + 15 domain) plus 31 external plugins — with **3 FLOW `manual`** and **gate 2 blocked · 31 review · 108 pilot · 2 `production-candidate`** (`dsh-auto-review` and `dsh-plugin-guide` are the two PCs; 14 rows passed a real G0–G3 boot on host 0.2.2-rc.3 and the other 129 rows are checked), checker **143/143 rows on `dsh-standards@1.7.0`**. CI can call `PerryLink/dsh-hcb-action@main`.

A separate runtime layer adds **166 rows / 1,131 evidence files** (83 rows at 0.3.0-rc.2 + 83 at 0.3.0-rc.3; runtime latestHost=0.3.0-rc.3); it does not relabel the 143-row declared matrix.
