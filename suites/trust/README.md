# Trust Suite

One entry point for the four packages that make DeepSeek Harness sessions
reviewable and auditable:

| Package | Role | Source |
|---|---|---|
| `dsh-auto-review` | second-model review of approval requests | npm / GitHub |
| `dsh-permission-rules` | declarative allow/ask/deny rules, including network policy | npm / GitHub |
| `dsh-audit-log` | local hash-chained audit log with CUA operation/approval evidence + SIEM export | npm / GitHub |
| `dsh-review-inbox` | human-exception queue for auto-review fallbacks and permission asks | npm / GitHub |

All four packages are on npm as of 2026-12-19 (`dsh-audit-log@0.3.1`,
`dsh-review-inbox@0.2.1`); the installer now uses npm specs. The perrylink-dsh-kit
roster (`plugins.txt`) remains the 95-spec mainline for now; the newly
published packages (`dsh-fin-statement`, `dsh-insurance-claim`, `dsh-sanctions`
and the five workbenches) can be added in a future roster revision. The
packages keep their own names, manifests and versions — this directory is an
entry point, not a new brand or a bundle package.

## Install

```sh
./suites/trust/install-trust.sh [profile]     # default: web
./suites/trust/install-trust.ps1 -Profile web
```

The script installs all four packages into the chosen profile. Review the
permission rules and the auto-review configuration after installation; this
suite does not change their defaults.

## What it gives you

1. `dsh-auto-review` reviews approval requests with a second model.
2. `dsh-permission-rules` decides allow/ask/deny before the request reaches the
   tool, including network-host rules. 0.10.0 adds optional per-tool call
   quotas (e.g. `mcp__*` with a sliding window) with audit; see its README.
3. `dsh-audit-log` writes a tamper-evident local audit chain; rejected network
   connections, auto-review verdicts, and CUA operation/approval evidence
   (`cua.operation` / `cua.approval`) can be ingested automatically. CUA
   approvals are observed through the user-questions waterfall (best effort,
   not a veto and not a native durable approval event); operation records say
   `settled`/`failed`, not native success/failure. For an incident pack, pair
   it with `dsh-ir` (`github:PerryLink/dsh-ir#v0.2.0`, optional, not installed
   by this script).
4. `dsh-review-inbox` records human exceptions, so a review decision is not
   lost when the model cannot finish the review.

Optional: `dsh-review-lenses` (npm `0.2.0`) adds review lenses for diffs; it
is not installed by this script because it needs the forge bundle.

## Verify

The patch ids are `dsh-auto-review`, `permission-rules` (not
`dsh-permission-rules`), `dsh-audit-log` and `dsh-review-inbox`. To check the
profile you installed into:

```sh
dsh --profile web --dump-config \
  | grep -E 'id: (dsh-auto-review|permission-rules|dsh-audit-log|dsh-review-inbox)'
```

If `--dump-config` fails with `patch: entry "..." not found` for an entry this
suite does not install (for example `dsh-locator`), that profile's own
`cordis.patch.yml` is stale; it is not a Trust Suite problem. Verify the suite
in a throwaway profile without touching the existing profile:

```sh
TRUST_HOME=$(mktemp -d)
DSH_HOME="$TRUST_HOME" ./suites/trust/install-trust.sh verify
DSH_HOME="$TRUST_HOME" dsh --profile verify --dump-config \
  | grep -E 'id: (dsh-auto-review|permission-rules|dsh-audit-log|dsh-review-inbox)'
```

Four matching `id:` rows prove the bundle patches resolve to the expected
entries. Remove the throwaway directory when you are done.

`not affiliated with DeepSeek`. The packages remain community projects.
