# PerryLink DSH 0.4.0 Migration & Deprecation Mapping (`MIGRATION_040.md`)

> Policy: Every CLI or package rename/deprecation follows the **>= 2 minor versions AND >= 90 calendar days** dual-alias window (`npm deprecate` only; `npm unpublish` is permanently forbidden).

| Old Package / CLI | Replacement / Target | Phase / WP | Window Rule | Earliest Removal Date |
| :--- | :--- | :--- | :--- | :--- |
| `dsh-session-pin` | Deprecated (unblocked) | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `dsh-research-hub` | `dsh-research-pack` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `dsh-catalog` | `dsh-family-catalog` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `@perrylink/dsh-github` | `dsh-github-bot` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `@perrylink/dsh-skill-pack-security-provider` | `dsh-security-pack` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `@perrylink/dsh-einvoice` | `dsh-einvoice` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `dsh-agent-identity` (bare name) | `@perrylink/dsh-agent-identity` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `dsh-mcp-gateway` (bare name) | `@perrylink/dsh-mcp-gateway` | Phase 0 / WP-03a | `>=2` minor & `>=90d` | 2027-04-01 |
| `@perrylink/dsh-plugin-doctor` | `dsh-clinic` (`/doctor`) | Phase 3 / WP-03b | After `dsh-clinic /doctor` GA + `>=90d` | TBD (Post-GA + 90d) |
| `dshdev` (CLI alias) | `dsh-dev` (`dsh-plugin-devtools`) | Phase 1–3 / Rule #4 | `>=2` minor & `>=90d` & `<10%` weekly share | TBD (Post-GA + 90d) |
| `dsh-defend` | `dsh-security-pack` | Phase 1 / WP-10a | Batch 11 merge | 2027-04-01 |
| `dsh-reach` | `dsh-phone-inbox` | Phase 1 / WP-10a | Batch 11 merge | 2027-04-01 |
| `dsh-claude-move` | Sunset observation (180d) | Phase 1 / WP-10a | 180-day Sunset | 2027-07-01 |

```json
{
  "schema": "perrylink.migration/v1",
  "generatedAt": "2026-12-25",
  "policy": {
    "minMinorVersions": 2,
    "minCalendarDays": 90,
    "npmUnpublishAllowed": false
  },
  "entries": [
    { "old": "dsh-session-pin", "replacement": null, "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-research-hub", "replacement": "dsh-research-pack", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-catalog", "replacement": "dsh-family-catalog", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "@perrylink/dsh-github", "replacement": "dsh-github-bot", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "@perrylink/dsh-skill-pack-security-provider", "replacement": "dsh-security-pack", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "@perrylink/dsh-einvoice", "replacement": "dsh-einvoice", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-agent-identity", "replacement": "@perrylink/dsh-agent-identity", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-mcp-gateway", "replacement": "@perrylink/dsh-mcp-gateway", "wp": "WP-03a", "earliestRemoval": "2027-04-01" },
    { "old": "@perrylink/dsh-plugin-doctor", "replacement": "dsh-clinic", "wp": "WP-03b", "earliestRemoval": null },
    { "old": "dshdev", "replacement": "dsh-dev", "wp": "Rule-4", "earliestRemoval": null },
    { "old": "dsh-defend", "replacement": "dsh-security-pack", "wp": "WP-10a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-reach", "replacement": "dsh-phone-inbox", "wp": "WP-10a", "earliestRemoval": "2027-04-01" },
    { "old": "dsh-claude-move", "replacement": null, "wp": "WP-10a", "earliestRemoval": "2027-07-01" }
  ]
}
```
