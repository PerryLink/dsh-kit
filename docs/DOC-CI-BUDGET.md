# 文档与 CI 预算（草案，2026-12-06）

目标：把 887 份 README / 604 个 workflow 的复制成本降下来，同时不牺牲用户能找到信息。

## 分层

1. **根目录一页**：`plugins/README.md` + `catalog.json` 生成；只放：一句话、安装命令、兼容 badge、精选包入口、完整目录链接。
2. **仓内 README ≤120 行**：Quick start、配置、工具/命令表、安全边界、License。
3. **兼容性单点**：`perrylink-dsh-kit/data/compat.json`（engines + peer + CI 结果）生成；README 只嵌 badge，不再每仓维护 50–100 行兼容矩阵。
4. **语言**：默认中文主 README + 英文摘要；只有 8–10 个旗舰仓保留完整英/西/葡/印译文。

## 量化目标

| 项 | 现状 | 目标 |
|---|---:|---:|
| README 文件 | 887 | ≤190 |
| README 字节 | 29.2 MB | ≤6 MB |
| 安装命令唯一数 | 52 / 381 | 52 / 60 |
| 兼容矩阵唯一行 | 3,139 / 62,031 | 3,139 / 4,000 |
| workflow 文件 | 604 | ≤10 个 reusable + 每仓 1 个 caller |
| peer 区间写法 | 13 种 | 1–2 种 |

## 迁移顺序

1. 先做 `compat.json` 生成器 + README badge，不改正文。
2. 选 5 个旗舰仓试点：README 压到 120 行、保留中英；其余语言移到 `docs/i18n/` 存档。
3. 把 `ci.yml/publish.yml/scorecard.yml/release.yml` 收敛为 reusable workflow；每仓只留 `ci.yml` caller。
4. 每季度跑 `node scripts/check-doc-budget.mjs`，只报告不阻断，直到基线稳定。

## 不做

- 不删除现有译文；先移到 `docs/i18n/`，保留历史。
- 不在同一次改动里同时压缩 README 和改 CI，避免 review 不可读。