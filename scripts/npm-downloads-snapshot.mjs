#!/usr/bin/env node
// npm-downloads-snapshot.mjs — the family's monthly npm download baseline.
//
// WHY THIS EXISTS
// The family's download figures have been measured by one-off scripts, read off a terminal and
// pasted into a profile README by hand, so there is exactly one number and no series. Without a
// series no distribution change can be judged: a figure that moves 4% between two hand readings
// taken 40 days apart is indistinguishable from registry noise, and a change that "felt effective"
// cannot be checked against anything. This script turns the reading into a committed, append-only
// series: one dated entry per run, every roster package's week and month value, the totals, and the
// failures. Run it monthly and the delta between two entries is the measurement.
//
// WHAT IT READS
//   * the roster: plugins.txt at the repo root — the single source of truth for install-all.sh,
//     install-all.ps1 and scripts/check-parity.mjs. This script keeps no name list of its own; the
//     parsed spec set is hashed into every entry (`cohortSha256`) so a later reader can tell whether
//     a month-over-month move came from the packages or from the roster changing underneath it.
//   * npm: https://api.npmjs.org/downloads/point/{last-week,last-month}/<specs> — the registry's own
//     rolling windows (last-week = the last 7 complete UTC days, last-month = the last 30). The
//     window the registry actually served is stored in the entry, so an entry stays readable after
//     the rolling window has moved on.
//
// WHAT IT WRITES
//   data/npm-downloads-snapshots.json — one `snapshots[]` entry per date, oldest first. Appends;
//   never rewrites or drops an entry for another date. Re-running on a date that already has an
//   entry REPLACES that entry in place, so a second run on the same day cannot produce a duplicate
//   and a run that failed halfway can be repaired by running it again.
//
// FAILURE BEHAVIOUR
// A package that is not published (HTTP 404) is recorded as `null`, not as 0 and not as an error:
// `null` means "asked, no answer", 0 means "the registry says nobody downloaded it". A network or
// 429 failure is retried three times with backoff, then recorded as `null` in `packages` and as an
// entry in `failures`, and the run continues. The script exits non-zero only when the output file
// cannot be parsed (so history is never clobbered) or when no name answered at all — a total
// outage, which must not be written into the series as a real zero.
//
// USAGE
//   node scripts/npm-downloads-snapshot.mjs                    # snapshot the roster, append today
//   node scripts/npm-downloads-snapshot.mjs --no-write         # print the numbers, write nothing
//   node scripts/npm-downloads-snapshot.mjs --date 2026-11-01  # stamp a specific date
//   node scripts/npm-downloads-snapshot.mjs --out <path>       # write somewhere else (drills/tests)
//   node scripts/npm-downloads-snapshot.mjs --cohort-file <p>  # audit-only: probe another name set
//   node scripts/npm-downloads-snapshot.mjs --baseline <n>     # compare the month total to <n>
//   node scripts/npm-downloads-snapshot.mjs --range 2026-09-05:2026-10-04   # re-measure a stored window
//   node scripts/npm-downloads-snapshot.mjs --endpoint <url>   # failure drill: point it at a dead host
//
// WHY --range EXISTS
// The registry keeps revising its counters upward for the most recent day or two, so a window read
// the day after it closed can be several percent low. Re-measured 2026-10-13 against the profile
// README's own record (the same 52 names): the window 09-04..10-03 read 162,266 against 158,593
// recorded, 09-05..10-04 read 165,476 against 152,643 recorded (+8.4%), while 09-07..10-06 read
// 183,886 exactly as recorded. Every entry stores the window the registry served for this reason,
// and `--range` is how that window is asked again later.
//
// HOW TO READ THE RESULT, AND HOW IT COMPARES TO THE README'S FIGURE
// See scripts/README-npm-downloads-snapshot.md. In one line: the README's headline (183,886 over the
// 30 days to 2026-10-06) is summed over the account's 52 npm names, while an entry here is summed
// over plugins.txt's specs. Same account, different cohort and a different window — the two totals
// are not like for like, and the entry stores which cohort it used so nobody has to guess.
//
// Zero runtime dependencies: node:fs, node:path, node:url, node:crypto and the built-in fetch.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_OUT = join(root, 'data', 'npm-downloads-snapshots.json')
const DEFAULT_ENDPOINT = 'https://api.npmjs.org/downloads/point'
const USER_AGENT = 'dsh-kit-npm-downloads-snapshot'

/** The README's trailing-30-day figure (window 09-07..10-06, measured 2026-10-07) — a different cohort; see the doc. */
const README_BASELINE = 183886

const DEFAULT_WINDOWS = [
  { key: 'week', path: 'last-week' },
  { key: 'month', path: 'last-month' },
]

// Rate limiting and batching. The registry is a shared service: one request at a time, a floor on
// the gap between calls, small batches, and a hard cap on the URL length, because the bulk endpoint
// takes its package list in the path.
const MIN_GAP_MS = 120
const TIMEOUT_MS = 15_000
const RETRIES = 3
const BACKOFF_MS = 600
const BULK_MAX_NAMES = 20
const BULK_MAX_URL = 1500
const SPEC = /^(?:@[a-z0-9-]+\/)?[a-z0-9][a-z0-9._-]*$/
/** Keys a JSON object cohort may carry that are metadata rather than package names. */
const META_KEYS = new Set(['range', 'schema', 'cohort', 'source', 'note', 'date', 'capturedAt', 'totals', 'packages', 'snapshots'])

const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const sha256 = (text) => createHash('sha256').update(text).digest('hex')
/**
 * Windows tools (PowerShell's `Set-Content -Encoding UTF8`, Notepad) prepend a BOM, and neither
 * JSON.parse nor a `#`-comment test survives it. Strip it on every file this script reads.
 */
const stripBom = (text) => (text.charCodeAt(0) === 0xfeff ? text.slice(1) : text)
const readText = (path) => stripBom(readFileSync(path, 'utf8'))
const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// --- arguments -------------------------------------------------------------

function parseArgs(argv) {
  const out = { write: true, baseline: README_BASELINE, endpoint: DEFAULT_ENDPOINT, out: DEFAULT_OUT }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const next = () => {
      const value = argv[++i]
      if (value === undefined) throw new Error(`${arg} needs a value`)
      return value
    }
    if (arg === '--no-write') out.write = false
    else if (arg === '--write') out.write = true
    else if (arg === '--date') out.date = next()
    else if (arg === '--out') out.out = resolve(next())
    else if (arg === '--cohort-file') out.cohortFile = resolve(next())
    else if (arg === '--baseline') out.baseline = Number(next())
    else if (arg === '--range') {
      const range = next()
      if (!/^\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}$/.test(range)) throw new Error(`--range must be YYYY-MM-DD:YYYY-MM-DD, got "${range}"`)
      out.range = range
    }
    else if (arg === '--endpoint') out.endpoint = next().replace(/\/+$/, '')
    else if (arg === '--help' || arg === '-h') out.help = true
    else throw new Error(`unknown argument "${arg}" (try --help)`)
  }
  if (out.date && !/^\d{4}-\d{2}-\d{2}$/.test(out.date)) throw new Error(`--date must be YYYY-MM-DD, got "${out.date}"`)
  return out
}

const HELP = `npm-downloads-snapshot — the family's monthly npm download baseline.

  node scripts/npm-downloads-snapshot.mjs [options]

  --no-write            print the numbers, do not touch the snapshot file
  --date YYYY-MM-DD     stamp the entry with this date (default: today, local time)
  --out PATH            write the snapshot file somewhere else
  --cohort-file PATH    audit-only: probe a JSON list (or object keyed by) npm names instead of
                        plugins.txt. Never used to write the roster's own series.
  --baseline N          compare the month total to N (default ${README_BASELINE}, the README's 30-day figure)
  --range A:B           re-measure one explicit window (YYYY-MM-DD:YYYY-MM-DD) instead of the two
                        rolling ones; the entry then carries a "range" key, not week/month
  --endpoint URL        override the downloads endpoint (a failure drill points it at a dead host)
`

// --- the cohort: plugins.txt, parsed exactly the way check-parity.mjs parses it ---

function parseRoster() {
  const text = readText(join(root, 'plugins.txt'))
  const specs = []
  const frozen = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    // A trailing "# ..." comment records the package's maintenance status and is not part of the spec.
    const spec = line.replace(/\s+#.*$/, '').trim()
    if (!spec) continue
    specs.push(spec)
    if (/#\s*🧊\s*FROZEN/.test(line)) frozen.push(spec)
  }
  if (specs.length === 0) throw new Error('plugins.txt lists no packages — refusing to write an empty baseline')
  for (const spec of specs) if (!SPEC.test(spec)) throw new Error(`plugins.txt: "${spec}" is not a valid npm spec`)
  const duplicates = specs.filter((spec, i) => specs.indexOf(spec) !== i)
  if (duplicates.length) throw new Error(`plugins.txt lists duplicates: ${[...new Set(duplicates)].join(', ')}`)
  return { specs, frozen, cohort: 'perrylink-dsh-kit/plugins.txt' }
}

/** Audit-only cohort: a JSON array of names, or an object whose keys are names (e.g. a download cache). */
function readCohortFile(path) {
  const raw = JSON.parse(readText(path))
  const names = Array.isArray(raw) ? raw : Object.keys(raw).filter((key) => !META_KEYS.has(key) && SPEC.test(key))
  const specs = [...new Set(names.map((n) => String(n).trim()).filter((n) => SPEC.test(n)))].sort()
  if (specs.length === 0) throw new Error(`${path}: no npm names found (expected a JSON array, or an object keyed by name)`)
  return { specs, frozen: [], cohort: path }
}

// --- fetching --------------------------------------------------------------

let lastCallAt = 0

async function throttle() {
  const wait = MIN_GAP_MS - (Date.now() - lastCallAt)
  if (wait > 0) await sleep(wait)
  lastCallAt = Date.now()
}

/** 4xx other than 429 will not improve on retry — 404 in particular is an answer, not a failure. */
function isPermanent(message) {
  const match = /HTTP (\d{3})/.exec(message)
  if (!match) return false
  const code = Number(match[1])
  return code === 404 || (code >= 400 && code < 500 && code !== 429)
}

async function getJson(url, endpoint, attempts = RETRIES) {
  let last = new Error('no attempt was made')
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      await throttle()
      const res = await fetch(url, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (res.ok) return await res.json()
      last = new Error(`HTTP ${res.status}`)
      if (isPermanent(last.message)) throw last
    } catch (error) {
      last = error instanceof Error ? error : new Error(String(error))
      if (isPermanent(last.message)) throw last
    }
    if (attempt < attempts - 1) await sleep(BACKOFF_MS * (attempt + 1))
  }
  throw last
}

const chunk = (items, size) => {
  const out = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

const encodeSpec = (spec) => (spec.startsWith('@') ? spec.replace('/', '%2F') : spec)

/**
 * One registry window for the whole cohort.
 * Bulk first (unscoped names only — the endpoint answers 400 for a scoped name in a bulk path), then
 * one request per name for everything the bulk pass did not resolve. A failed batch therefore costs
 * a round of single requests, not twenty nulls.
 */
async function collectWindow(win, specs, endpoint, log) {
  const values = new Map()
  let window = null
  let nulls = 0
  const failures = []
  const noteWindow = (payload) => {
    if (!window && typeof payload?.start === 'string') window = { start: payload.start, end: payload.end }
  }

  let batches = chunk(specs.filter((spec) => !spec.startsWith('@')), BULK_MAX_NAMES)
  // The URL is the package list, so an oversized batch is split rather than truncated. With
  // BULK_MAX_NAMES=20 this never fires; the guard is what keeps it from firing silently later.
  while (batches.some((batch) => `${endpoint}/${win.path}/${batch.join(',')}`.length > BULK_MAX_URL)) {
    const split = []
    for (const batch of batches) {
      if (`${endpoint}/${win.path}/${batch.join(',')}`.length > BULK_MAX_URL && batch.length > 1) {
        split.push(batch.slice(0, Math.ceil(batch.length / 2)), batch.slice(Math.ceil(batch.length / 2)))
      } else split.push(batch)
    }
    batches = split
  }

  for (const batch of batches) {
    try {
      const payload = await getJson(`${endpoint}/${win.path}/${batch.join(',')}`, endpoint)
      noteWindow(payload)
      for (const spec of batch) {
        const value = payload?.[spec]
        values.set(spec, typeof value?.downloads === 'number' ? value.downloads : null)
      }
    } catch (error) {
      log(`  ! bulk lookup failed for ${batch.length} name(s): ${String(error.message).slice(0, 90)} — retrying them one by one`)
    }
  }

  for (const spec of specs.filter((s) => !values.has(s))) {
    try {
      const payload = await getJson(`${endpoint}/${win.path}/${encodeSpec(spec)}`, endpoint)
      noteWindow(payload)
      values.set(spec, typeof payload?.downloads === 'number' ? payload.downloads : null)
    } catch (error) {
      const message = String(error.message).slice(0, 120)
      values.set(spec, null)
      if (!/HTTP 404/.test(message)) failures.push({ name: spec, error: message })
    }
  }

  for (const value of values.values()) if (value === null) nulls++
  const answered = [...values.values()].filter((v) => v !== null).length
  const total = [...values.values()].reduce((sum, v) => sum + (v ?? 0), 0)
  return { values, window, answered, nulls, failures, total }
}

// --- the snapshot file -----------------------------------------------------

function loadDocument(path) {
  if (!existsSync(path)) {
    return {
      schema: 1,
      cohort: 'perrylink-dsh-kit/plugins.txt',
      endpoint: DEFAULT_ENDPOINT,
      unit: 'npm downloads per registry window; null = asked and not answered (never a zero)',
      windows: { week: 'last 7 complete UTC days', month: 'last 30 complete UTC days' },
      snapshots: [],
    }
  }
  let parsed
  try {
    parsed = JSON.parse(readText(path))
  } catch (error) {
    throw new Error(`${path} is not valid JSON (${String(error.message).slice(0, 80)}) — fix or move it; refusing to overwrite history`)
  }
  if (!parsed || !Array.isArray(parsed.snapshots)) {
    throw new Error(`${path} has no snapshots[] array — refusing to overwrite it`)
  }
  return parsed
}

// --- main ------------------------------------------------------------------

async function main() {
  let args
  try {
    args = parseArgs(process.argv.slice(2))
  } catch (error) {
    console.error(`npm-downloads-snapshot: ${error.message}`)
    process.exit(2)
  }
  if (args.help) {
    console.log(HELP)
    return
  }

  const { specs, frozen, cohort } = args.cohortFile ? readCohortFile(args.cohortFile) : parseRoster()
  const date = args.date ?? localDate()
  const log = (line) => console.log(line)
  // `--range` re-measures one explicit window (a stored entry's own window, usually) instead of the
  // two rolling ones. Such an entry carries `range` keys rather than week/month, so nothing that
  // reads `totals.month` can mistake one for a monthly reading.
  const windowSet = args.range ? [{ key: 'range', path: args.range }] : DEFAULT_WINDOWS

  console.log(`perrylink-dsh-kit npm download snapshot — ${date}`)
  console.log(`cohort: ${cohort} — ${specs.length} specs${frozen.length ? ` (${frozen.length} frozen)` : ''}  sha256 ${sha256(specs.join('\n')).slice(0, 12)}…`)

  const packages = {}
  const totals = {}
  const answered = {}
  const failures = {}
  const windows = {}
  let anyAnswered = 0

  for (const win of windowSet) {
    const started = Date.now()
    const result = await collectWindow(win, specs, args.endpoint, log)
    const sorted = [...result.values.entries()].sort((a, b) => (b[1] ?? -1) - (a[1] ?? -1))
    for (const [spec, value] of result.values) {
      packages[spec] = { ...(packages[spec] ?? {}), [win.key]: value }
    }
    totals[win.key] = result.total
    answered[win.key] = result.answered
    failures[win.key] = result.failures
    if (result.window) windows[win.key] = result.window
    anyAnswered += result.answered

    const range = result.window ? `${result.window.start}..${result.window.end}` : 'window unknown'
    console.log(`\n${win.key.padEnd(5)} ${range}   total ${result.total.toLocaleString('en-US')}   answered ${result.answered}/${specs.length}   null ${result.nulls}   (${((Date.now() - started) / 1000).toFixed(1)}s)`)
    for (const [spec, value] of sorted.slice(0, 10)) console.log(`   ${String(value ?? '—').padStart(8)}  ${spec}`)
    const published = sorted.filter(([, value]) => value !== null)
    console.log('   — lowest 5 published —')
    for (const [spec, value] of published.slice(-5)) console.log(`   ${String(value).padStart(8)}  ${spec}`)
    if (result.failures.length) {
      console.log(`   failures (${result.failures.length}, recorded as null):`)
      for (const failure of result.failures) console.log(`     ${failure.name}  ->  ${failure.error}`)
    }
  }

  const lastKey = windowSet[windowSet.length - 1].key
  const unpublished = specs.filter((spec) => packages[spec]?.[lastKey] === null).length
  console.log(`\nnulls: ${unpublished} of ${specs.length} spec(s) answered nothing on the ${lastKey} window — not published, or every request failed`)

  if (Number.isFinite(args.baseline) && typeof totals.month === 'number') {
    const month = totals.month ?? 0
    const delta = month - args.baseline
    console.log(`\nbaseline ${args.baseline.toLocaleString('en-US')} = the profile README's 30-day figure (52 npm names, window 09-07..10-06, measured 2026-10-07).`)
    console.log(`this run's month total ${month.toLocaleString('en-US')} → ${delta >= 0 ? '+' : '−'}${Math.abs(delta).toLocaleString('en-US')} against it.`)
    console.log(`NOT like for like: ${specs.length} specs here vs 52 account names there, and the windows differ. Compare entry to entry, or re-run with --cohort-file to reproduce the README cohort.`)
  }

  if (anyAnswered === 0) {
    console.error('\nnpm-downloads-snapshot: FAIL — no name answered on any window; nothing written. A total outage is not a zero.')
    process.exit(1)
  }

  const entry = { date, capturedAt: new Date().toISOString(), cohort, cohortSize: specs.length, frozenSize: frozen.length, cohortSha256: sha256(specs.join('\n')), endpoint: args.endpoint, windows, answered, totals, failures, packages }

  if (!args.write) {
    console.log('\n--no-write: nothing written.')
    return
  }

  const document = loadDocument(args.out)
  const index = document.snapshots.findIndex((snapshot) => snapshot?.date === date)
  const replaced = index >= 0
  if (replaced) document.snapshots[index] = entry
  else document.snapshots.push(entry)
  document.snapshots.sort((a, b) => String(a.date).localeCompare(String(b.date)))
  document.cohort = entry.cohort
  document.endpoint = entry.endpoint
  mkdirSync(dirname(args.out), { recursive: true })
  writeFileSync(args.out, `${JSON.stringify(document, null, 2)}\n`, 'utf8')
  console.log(
    `\n${replaced ? 'replaced the existing' : 'appended a new'} ${date} entry in ${args.out.replace(root, '.')} — ` +
      `${document.snapshots.length} snapshot(s): ${document.snapshots.map((s) => s.date).join(', ')}`,
  )
}

main().catch((error) => {
  console.error(`npm-downloads-snapshot: FAIL — ${error?.message ?? error}`)
  process.exit(1)
})
