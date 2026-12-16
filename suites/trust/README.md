# Trust Suite

One entry point for the four packages that make DeepSeek Harness sessions
reviewable and auditable:

| Package | Role | Source |
|---|---|---|
| `dsh-auto-review` | second-model review of approval requests | npm / GitHub |
| `dsh-permission-rules` | declarative allow/ask/deny rules, including network policy | npm / GitHub |
| `dsh-audit-log` | local hash-chained audit log with SIEM export | **GitHub only today** |
| `dsh-review-inbox` | human-exception queue for auto-review fallbacks and permission asks | **GitHub only today** |

`dsh-audit-log` and `dsh-review-inbox` are not on npm yet; the installer uses
their GitHub sources so the suite is usable before an npm publication. The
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
   tool, including network-host rules.
3. `dsh-audit-log` writes a tamper-evident local audit chain; rejected network
   connections and auto-review verdicts can be ingested automatically.
4. `dsh-review-inbox` records human exceptions, so a review decision is not
   lost when the model cannot finish the review.

## Verify

```sh
dsh --profile web --dump-config | grep -E 'id: (dsh-auto-review|dsh-permission-rules|dsh-audit-log|dsh-review-inbox)'
```

`not affiliated with DeepSeek`. The packages remain community projects.
