# Official-market candidates (14)

Curated format-1 plugin index for the first-wave candidates in `perrylink-dsh-kit`.
This is an independent community list, **not affiliated with DeepSeek**, not a
safety certification, and not an official marketplace.

- Index: `index.json` (DSH plugin market format 1)
- Source list: `scripts/build-official-ready-index.mjs`
- Rebuild: `npm run build:official-ready` (fetches npm metadata)
- Check: `npm run check:official-ready` (fetches npm metadata and compares with the committed index; it is not an offline check)
- Official validator: `@deepseek-ai/dsh-plugin-market-index` is applied during build.

## Groups

| Group | Plugins |
|---|---|
| Voice (6) | `dsh-auto-review`, `dsh-industry-research`, `dsh-research-report`, `dsh-memento`, `dsh-permission-rules`, `dsh-mcp-panel` |
| Governance (3) | `dsh-audit-log`, `dsh-review-inbox`, `dsh-review-lenses` |
| Vertical (5) | `dsh-check-pack`, `dsh-einvoice`, `dsh-fin-statement`, `dsh-construction-doc-check`, `dsh-sanctions` |

> `dsh-customs-mcp` is a standalone MCP server, not a DSH bundle, so format 1
> (which only lists installable bundles) cannot index it. It remains an MCP
> companion for customs workflows; `dsh-fin-statement` takes the 14th slot.

## Use

Add `https://perrylink.github.io/dsh-kit/official-ready/index.json` as a custom
plugin index source in DSH Settings → Plugins → Discover, or point the
`plugin-market` service at it in a test profile.

## Status

- Built: 2026-12-19, after the first publish of the six previously unpublished
  packages and the 0.3.0-rc.4 compatibility pass.
- DSH baseline: `0.3.0-rc.4`; 0.3.0 final was not published at build time.
- Some candidates are first npm releases; first-release provenance is not
  available unless published through an OIDC workflow. See each repo README.
- Labels/categories are this index's own taxonomy; they are not official
  verification or security ratings.
