# npm download snapshot — the family's monthly baseline

`scripts/npm-downloads-snapshot.mjs` records every roster package's npm downloads into an
append-only series so a distribution change can be judged instead of asserted.

## Why it exists

Until now the family's download figures were produced by one-off scripts, read off a terminal and
pasted into the profile README by hand. That yields **one number** — the current reading — and no
series. With a single reading, a change that moved downloads by 4% is indistinguishable from
registry noise, and a change that *felt* effective cannot be checked at all. The snapshot file is
that missing baseline: two entries are a measurement, one entry is an anecdote.

## What it reads (and what it deliberately does not)

| Input | Why |
|---|---|
| `plugins.txt` at the repo root | The single source of truth for the roster — the same file `install-all.sh`, `install-all.ps1` and `scripts/check-parity.mjs` derive from. **This script keeps no package list of its own.** |
| `https://api.npmjs.org/downloads/point/{last-week,last-month}/<specs>` | The registry's own rolling windows. `last-week` = the last 7 complete UTC days, `last-month` = the last 30. The window actually served is stored in the entry. |

The parsed spec set is hashed into every entry as `cohortSha256`. If the roster changes between two
months, the hash changes and a reader can tell that the total moved because the cohort moved —
without that, a new package joining `plugins.txt` looks exactly like growth.

Two API facts the script is built around, both measured 2026-10-13:

- the bulk point endpoint takes its package list **in the path**, so it is batched (20 names) and its
  URL is length-guarded;
- **a scoped name in a bulk path is a hard `HTTP 400`** (`scoped packages are not currently
  supported in bulk lookups`), so `@perrylink/*` specs always get their own request.

## When to run it

- **Monthly**, on or just after the 1st — the README's own value table lists npm downloads under
  "Where the plugins live" with the update trigger **monthly**, and its badge reads
  `npm downloads 30d`.
- **After a distribution push** (a directory listing, an awesome-list entry, a mirror job), when you
  want the move attributable to that push rather than to the month.
- Re-running on a date that already has an entry **replaces that entry in place**, so the same day
  can be run twice — after a partial failure, for instance — without producing a duplicate or a
  second, contradictory reading for that day.

```sh
node scripts/npm-downloads-snapshot.mjs                 # snapshot the roster, append today
node scripts/npm-downloads-snapshot.mjs --no-write      # print the numbers, write nothing
node scripts/npm-downloads-snapshot.mjs --date 2026-11-01
node scripts/npm-downloads-snapshot.mjs --no-write --range 2026-09-05:2026-10-04   # re-measure one window
```

It is **not** wired into CI: it needs the network and it writes a data file, and a workflow that
commits its own output is a second writer of a number that must have one. Run it by hand, monthly.

## The registry revises its own counters — read small deltas with care

npm keeps revising the most recent day or two **upward**, so a window read the day after it closed can
be several percent low. Measured 2026-10-13 by re-probing the profile README's own record (its 52
names, its windows):

| Window | Recorded then | Re-measured 2026-10-13 | Delta |
|---|---|---|---|
| 2026-08-23..09-21 | 134,856 | 136,518 | +1.2% |
| 2026-09-04..10-03 | 158,593 | 162,266 | +2.3% |
| 2026-09-05..10-04 | 152,643 | 165,476 | **+8.4%** |
| 2026-09-07..10-06 | 183,886 | 183,886 | 0 |

The third row is the reason this section exists: the page's changelog recorded 152,643 as **the first
decrease** in the series, and it was a measurement artifact — on today's counters that window is
8.4% *higher* than the window before it, not lower. (The row that had settled, 09-07..10-06, comes
back exact, which is what makes the other three revisions rather than a changed method.)

Consequences for reading the series:

- **A fresh entry's own totals are a floor**, most of all for its last one or two days. `answered`
  and the stored `windows` are there so the same window can be re-measured later with
  `--range <start>:<end>`.
- **Do not call a month-over-month move smaller than a few percent.** Re-measure both windows with
  `--range` before treating a small delta as real, and treat a large one as real only when the
  earlier entry has also been re-measured.
- Never "correct" an old entry in place: an entry is what was measured on its date. A re-measurement
  of an old window is a **new** dated entry — that is the same rule the profile page applies to its
  own rounds.

## What it writes

`data/npm-downloads-snapshots.json` — `snapshots[]`, one entry per date, oldest first:

```jsonc
{
  "date": "2026-10-13",
  "capturedAt": "2026-10-13T14:22:31.004Z",
  "cohort": "perrylink-dsh-kit/plugins.txt",
  "cohortSize": 92,
  "frozenSize": 5,
  "cohortSha256": "68abd1bfffbc…",
  "windows": { "week": { "start": "2026-10-05", "end": "2026-10-11" },
               "month": { "start": "2026-09-12", "end": "2026-10-11" } },
  "answered": { "week": 92, "month": 92 },
  "totals": { "week": 109736, "month": 224894 },
  "failures": { "week": [], "month": [] },
  "packages": { "dsh-auto-review": { "week": 2080, "month": 7111 }, "…": {} }
}
```

Reading it:

- **`null` is not zero.** `null` means *asked and not answered* — the package is not published
  (HTTP 404) or five requests failed. Zero means the registry says nobody downloaded it. A total is
  a sum over the values that exist, and `answered` says how many of the cohort those were; a total
  with `answered` well below `cohortSize` is a floor, not a total.
- **Compare entry to entry**, not entry to README. The month-over-month delta on the same window
  kind is the signal.
- **Retired packages are absent by design.** They are not in `plugins.txt`, so they are not in the
  cohort — their downloads still count on npm and on the profile page's own figure, but they are not
  part of what the family publishes.

## Comparing with the profile README's figure

The README (PerryLink profile, "Where the plugins live") states **183,886 over the trailing 30 days**
for the npm window **09-07..10-06**, measured 2026-10-07. That figure and an entry here are **not
like for like**, and the script says so when it prints the comparison:

| | README figure | a snapshot entry |
|---|---|---|
| Cohort | the account's **52 npm names** — every published name, including deprecated ones (`@perrylink/dsh-cert-mcp`, `layacore*`, `dsh-plugin-upgrade-015`) and non-roster names (`jevcore*`, `laya-mcp`, `dsh-laya`) | the **`plugins.txt` roster** (92 specs on 2026-10-13) |
| Window | 09-07..10-06 (hand-picked, month-bounded) | `last-month` — the last 30 complete UTC days, which slides |

So a direct subtraction of the two totals measures the cohort difference as much as the trend. Two
legitimate ways to compare:

1. **Series first.** Wait for the second entry and compare entry *n* with entry *n+1*: same cohort
   (check `cohortSha256`), same window kind, same method. That delta is the measurement.
2. **Audit only, for calendar-day reconciliation with the README**, re-probe the README's own cohort
   with `--cohort-file` — it accepts a JSON array of names or an object keyed by name:

   ```sh
   node scripts/npm-downloads-snapshot.mjs --no-write --cohort-file D:/Projects/perrylink/_npm-dl-cache.json
   ```

   `--no-write` matters: the roster's series must never be written from a different cohort. That
   cache is a *different repository's* file — read it, never edit it, and read it only to reconcile.

**This script never edits the README.** The README stays the one prose site for the headline figure
(the profile's own instrumentation discipline: a figure lives in exactly one site, everything else
links or is absent). The snapshot file is the history site, not a second home for the headline.

## Failure behaviour

| Case | What happens |
|---|---|
| Package not published (`HTTP 404`) | recorded as `null`, no retry, not counted as an error |
| Network error / timeout / `429` | 3 attempts with 600 ms × attempt backoff, then `null` + an entry in `failures[window]`, run continues |
| One bulk batch fails | logged, and the batch's names are retried **one request per name**; the batch failure cannot null out 20 packages |
| Output file unparseable or shapeless | the run **aborts** and writes nothing — history is never clobbered |
| No name answers on any window | exit 1, nothing written: a total outage must not enter the series as a real zero |

Rate limiting is deliberate: sequential requests, a 120 ms floor between calls, 15 s timeout,
20-name batches. Drills that exercise the failure paths without touching the real file:

```sh
node scripts/npm-downloads-snapshot.mjs --endpoint http://127.0.0.1:9/downloads/point --out "$env:TEMP/drill.json"
```

All four behaviours were drilled for real on 2026-10-13: an unpublished name among published ones
(`null`, run continues, exit 0), a dead endpoint (both windows all-`null` with `failures` populated,
exit 1, **nothing written**), a corrupt snapshot file (abort, file left byte-identical), and
append-vs-replace (same date replaces → 1 entry; a new date appends → 2 entries).

`--cohort-file` also accepts a JSON object keyed by name, and both it and the snapshot file tolerate
a UTF-8 BOM (PowerShell's `Set-Content -Encoding UTF8` writes one; `JSON.parse` does not survive it).

## Related

- `plugins.txt` — the roster this cohort comes from.
- `scripts/check-parity.mjs` — derives the README's counts from the same file and fails on drift.
- `scripts/check-readme-links.mjs` — link gate for `README.md`.
- `data/npm-downloads-snapshots.json` — the series itself.
