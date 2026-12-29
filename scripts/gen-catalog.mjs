#!/usr/bin/env node
// Regenerate the searchable catalog snapshots consumed by perrylink-dsh-kit and
// dsh-plugin-portal.
//
// Single input: the family roster (`data/family.json`). Every `active` entry is
// included; `frozen`, `retired` and external entries stay out of the catalog on
// purpose — the catalog is the installable/searchable surface, while
// family.json remains the full inventory (including checkouts that are not
// plugins). The committed snapshot must therefore equal the active roster
// exactly, not a dated preflight dump.
//
// Per-entry derivation is unchanged from the previous generator: display names,
// summaries, group/tags, install command, tool count, README line count and the
// checkout's last-commit timestamp. The repository slug now comes from the
// roster's `repo` URL, so third-party entries keep their real owner.
//
// Usage:
//   node scripts/gen-catalog.mjs [--check] [--workspace <dir>] [--family <file>]
//                                [--kit-out <file>] [--portal-out <file>]
//
// Defaults are resolved from this file's location, so the script runs from a
// sibling checkout of the plugin workspace:
//   family    <plugins>/perrylink-dsh-kit/data/family.json
//   workspace <plugins>/..   (family.json `dir` values are `plugins/<repo>`
//                            relative to it; override with --workspace)
//   outputs   <plugins>/perrylink-dsh-kit/data/catalog.json
//             <plugins>/dsh-plugin-portal/data/catalog.json
//
// `--check` recomputes without writing and compares the on-disk snapshots
// against the current roster and checkouts. `generatedAt` and per-entry
// `updatedAt` are timestamp-only fields, so the comparison ignores them; a
// normal generation run refreshes them.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const KIT_ROOT = resolve(HERE, '..')
const PLUGIN_ROOT = resolve(KIT_ROOT, '..')

const USAGE = `Usage: node scripts/gen-catalog.mjs [--check] [--workspace <dir>] [--family <file>]
                                  [--kit-out <file>] [--portal-out <file>]`

const fail = (message) => {
  console.error(`gen-catalog: ${message}`)
  process.exit(1)
}

const flags = { check: false, quiet: false }
const overrides = {}
const argv = process.argv.slice(2)
for (let index = 0; index < argv.length; index += 1) {
  const arg = argv[index]
  if (arg === '--check') {
    flags.check = true
    continue
  }
  if (arg === '--quiet') {
    flags.quiet = true
    continue
  }
  if (arg === '--help' || arg === '-h') {
    console.log(USAGE)
    process.exit(0)
  }
  const named = /^--(workspace|family|kit-out|portal-out)(?:=(.*))?$/.exec(arg)
  if (named) {
    const value = named[2] !== undefined ? named[2] : argv[(index += 1)]
    if (!value || value.startsWith('--')) fail(`${named[0]} needs a value\n\n${USAGE}`)
    overrides[named[1]] = value
    continue
  }
  fail(`unknown argument: ${arg}\n\n${USAGE}`)
}

const familyFile = resolve(overrides.family ?? join(KIT_ROOT, 'data', 'family.json'))
const workspace = resolve(overrides.workspace ?? join(KIT_ROOT, '..', '..'))
const kitOut = resolve(overrides['kit-out'] ?? join(KIT_ROOT, 'data', 'catalog.json'))
const portalOut = resolve(overrides['portal-out'] ?? join(PLUGIN_ROOT, 'dsh-plugin-portal', 'data', 'catalog.json'))

if (!existsSync(familyFile)) {
  fail(`family roster not found: ${familyFile}
Pass --family <file>, or run inside the PerryLink plugin workspace where perrylink-dsh-kit/data/family.json exists.`)
}
let family
try {
  family = JSON.parse(readFileSync(familyFile, 'utf8'))
} catch (error) {
  fail(`${familyFile} is not valid JSON: ${error.message}`)
}
if (!Array.isArray(family.repos) || family.repos.length === 0) {
  fail(`${familyFile} has no non-empty repos[] array - the family roster is the only input of this generator`)
}
if (!existsSync(workspace)) {
  fail(`plugin workspace not found: ${workspace}
The roster's repo dirs are resolved against it; pass --workspace <dir-of-plugins>.`)
}

const active = family.repos.filter((entry) => entry.status === 'active')
if (active.length === 0) fail(`${familyFile} has no active repos - refusing to write an empty catalog`)
const duplicates = active
  .map((entry) => entry.name)
  .filter((name, index, names) => names.indexOf(name) !== index)
if (duplicates.length > 0) fail(`duplicate active roster name(s): ${[...new Set(duplicates)].join(', ')}`)

const repoDir = (entry) => (entry.dir ? resolve(workspace, entry.dir) : resolve(workspace, 'plugins', entry.name))
const missingDirs = active.filter((entry) => !existsSync(repoDir(entry)))
if (missingDirs.length > 0) {
  const shown = missingDirs.slice(0, 10).map((entry) => `${entry.name} -> ${repoDir(entry)}`)
  fail(`the family roster points at ${missingDirs.length} missing checkout(s) under ${workspace}:
  ${shown.join('\n  ')}${missingDirs.length > 10 ? `\n  ... and ${missingDirs.length - 10} more` : ''}
The catalog reads tools/README/updatedAt from the checkouts; sync them or pass --workspace <dir>.`)
}
const missingPackages = active.filter((entry) => !existsSync(join(repoDir(entry), 'package.json')))
if (missingPackages.length > 0) {
  fail(`active roster entr${missingPackages.length === 1 ? 'y has' : 'ies have'} no package.json in its checkout:
  ${missingPackages.slice(0, 10).map((entry) => `${entry.name} -> ${repoDir(entry)}`).join('\n  ')}
The catalog needs each package's name and description.`)
}

const GROUPS = {
  finance: 'finance',
  安全: 'security',
  公文: 'office',
  集成: 'integration',
  会话: 'session',
  招投标: 'tender',
  tender: 'tender',
  观测: 'observability',
  safety: 'security',
  生态: 'ecosystem',
  质量: 'quality',
  research: 'research',
  桌面: 'desktop',
  construction: 'construction',
  legal: 'legal',
  外贸: 'trade',
  data: 'data',
  documents: 'office',
  工程建设: 'construction',
  研究: 'research',
  'developer-tools': 'dev',
  法律: 'legal',
  logistics: 'logistics',
  esg: 'esg',
  integration: 'integration',
  trade: 'trade',
  医疗: 'medical',
  customs: 'customs',
  tools: 'dev',
  UX: 'ux',
  workflow: 'workflow',
  dev: 'dev',
  quality: 'quality',
  security: 'security',
  治理: 'governance',
}
const ALLOWED_GROUPS = new Set([
  'finance', 'security', 'office', 'integration', 'session', 'tender', 'observability',
  'ecosystem', 'quality', 'research', 'desktop', 'construction', 'legal', 'trade', 'data',
  'dev', 'logistics', 'esg', 'medical', 'customs', 'ux', 'workflow', 'governance',
  'compliance', 'other',
])
const GROUP_PATTERNS = [
  ['tender', /tender|bid-|rfq|protest/i],
  ['finance', /finops|einvoice|bankrec|ar-aging|ar-collection|ap-three|budget|invoice|payroll|travel-recon|settlement|payment|forecast/i],
  ['research', /research|lit-|cite|manuscript|meta-analysis|statcheck|sr-|retraction|zotero|library|doc-anchor|repro|paper|essay|grant|irb|nsfc|claim/i],
  ['office', /docx|pdf-|excel|table-|gongwen|translate|office|word|image-integrity/i],
  ['legal', /legal|contract|lawcite|pleading|labor|evidence|preclaim/i],
  ['compliance', /check$|-check|-qc$|audit|ledger|register|record|quality/i],
  ['dev', /github|lsp|mcp|plugin|codemod|scaffold|test-|checkpoint|session|observe|budget|composer|output|permission|memory|memento|cert|security|skill|local-ai|autotier|auto-review|mask|fast|dida|draw|click|phone|reach|locator|catalog|kit/i],
]

const groupOf = (name, description, entry) => {
  const category = (entry?.categories || []).find((value) => ALLOWED_GROUPS.has(value))
  if (category) return category
  const mapped = GROUPS[entry?.group]
  if (mapped && ALLOWED_GROUPS.has(mapped)) return mapped
  for (const [group, pattern] of GROUP_PATTERNS) {
    if (pattern.test(name) || pattern.test(description)) return group
  }
  return 'other'
}
const titleFromId = (name) => name
  .replace(/^dsh-/, '')
  .replace(/-/g, ' ')
  .replace(/\b\w/g, (character) => character.toUpperCase())
const displayName = (name, entry) => entry?.displayName || titleFromId(name)

const countTools = (checkout) => {
  let count = 0
  const walk = (directory) => {
    let children = []
    try {
      children = readdirSync(directory, { withFileTypes: true })
    } catch {
      return
    }
    for (const child of children) {
      if (child.name === 'node_modules' || child.name === '.git') continue
      const path = join(directory, child.name)
      if (child.isDirectory()) {
        walk(path)
      } else if (/\.(ts|mts|js|mjs)$/.test(child.name)) {
        let source = ''
        try {
          source = readFileSync(path, 'utf8')
        } catch {
          continue
        }
        count += (source.match(/defineTool\(|registerTool\(|tools\.register\(/g) || []).length
      }
    }
  }
  walk(join(checkout, 'src'))
  return count
}

const repoSlug = (entry) => {
  if (typeof entry.repo === 'string' && entry.repo.length > 0) {
    try {
      const url = new URL(entry.repo)
      const segments = url.pathname.split('/').filter(Boolean)
      if (url.hostname === 'github.com' && segments.length >= 2) {
        return `${segments[0]}/${segments[1].replace(/\.git$/, '')}`
      }
    } catch {
      // fall through to the PerryLink slug below
    }
  }
  return `PerryLink/${entry.name}`
}

const lastCommit = (checkout, fallback) => {
  try {
    const stamp = execFileSync('git', ['log', '-1', '--format=%cI'], {
      cwd: checkout,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim()
    return stamp || fallback
  } catch {
    return fallback
  }
}

const plugins = []
for (const entry of active) {
  const checkout = repoDir(entry)
  const name = entry.name
  const manifest = JSON.parse(readFileSync(join(checkout, 'package.json'), 'utf8'))
  const description = String(manifest.description || '').replace(/\s+/g, ' ').trim()
  const group = groupOf(name, description, entry)
  const chineseHead = description.match(/[\u4e00-\u9fff]/) ? description.slice(0, 80) : ''
  const summaryZh = chineseHead
    || (entry.displayNameZh ? `${entry.displayNameZh}（${entry.group || group}）` : '')
  const keywords = (manifest.keywords || [])
    .filter((keyword) => !/^dsh-plugin$|^deepseek-harness$/.test(keyword))
    .slice(0, 6)
  const npmName = manifest.name || entry.npmName || name
  let readmeLines = 0
  try {
    readmeLines = readFileSync(join(checkout, 'README.md'), 'utf8').split('\n').length
  } catch {
    // a checkout without a README still gets a catalog row
  }
  plugins.push({
    id: name,
    repo: repoSlug(entry),
    npmName,
    displayName: { zh: entry.displayNameZh || displayName(name, entry), en: entry.displayName || displayName(name, entry) },
    summary_en: (description || entry.displayName || entry.displayNameZh || name).slice(0, 200),
    summary_zh: summaryZh,
    tags: [...new Set([group, ...(entry.categories || []), ...(entry.group ? [entry.group] : []), ...keywords])],
    group,
    groupLabel: entry.group || '',
    aliases: [...(entry.displayNameZh ? [entry.displayNameZh] : []), ...(entry.displayName ? [entry.displayName] : [])],
    status: entry.status === 'active' ? 'active' : entry.status,
    install: `dsh plugin --profile web add ${npmName}`,
    tools: countTools(checkout),
    readmeLines: readmeLines,
    updatedAt: lastCommit(checkout, entry.git?.lastCommit || ''),
  })
}
plugins.sort((left, right) => left.group.localeCompare(right.group) || left.id.localeCompare(right.id))

const generatedAt = new Date().toISOString()
const snapshot = { schema: 'dsh-catalog/1', generatedAt, count: plugins.length, plugins }
const text = `${JSON.stringify(snapshot, null, 2)}\n`

const comparable = (doc) => JSON.stringify({
  schema: doc.schema,
  count: doc.count,
  plugins: (Array.isArray(doc.plugins) ? doc.plugins : []).map(({ updatedAt, ...rest }) => rest),
})

const readSnapshot = (file) => {
  if (!existsSync(file)) return null
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    fail(`${file} is not valid JSON: ${error.message}`)
  }
}

const describeDrift = (file, expected, actual) => {
  const problems = []
  if (actual?.schema !== expected.schema) problems.push(`schema ${JSON.stringify(actual?.schema)} != ${expected.schema}`)
  if (actual?.count !== expected.count) problems.push(`count ${actual?.count} != ${expected.count} active roster entries`)
  const actualPlugins = Array.isArray(actual?.plugins) ? actual.plugins : []
  if (actualPlugins.length !== expected.plugins.length) {
    problems.push(`plugins[] has ${actualPlugins.length} rows, expected ${expected.plugins.length}`)
  }
  const expectedById = new Map(expected.plugins.map((plugin) => [plugin.id, plugin]))
  const actualById = new Map(actualPlugins.map((plugin) => [plugin?.id, plugin]))
  const missing = [...expectedById.keys()].filter((id) => !actualById.has(id))
  const extra = [...actualById.keys()].filter((id) => !expectedById.has(id))
  if (missing.length > 0) problems.push(`missing active entries: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? ` (+${missing.length - 10})` : ''}`)
  if (extra.length > 0) problems.push(`entries that are no longer active: ${extra.slice(0, 10).join(', ')}${extra.length > 10 ? ` (+${extra.length - 10})` : ''}`)
  const changed = []
  for (const [id, plugin] of expectedById) {
    const shown = actualById.get(id)
    if (!shown) continue
    const { updatedAt: expectedUpdatedAt, ...expectedRest } = plugin
    const { updatedAt: actualUpdatedAt, ...actualRest } = shown
    if (JSON.stringify(expectedRest) !== JSON.stringify(actualRest)) {
      const fields = Object.keys({ ...expectedRest, ...actualRest })
        .filter((field) => JSON.stringify(expectedRest[field]) !== JSON.stringify(actualRest[field]))
      changed.push(`${id} (${fields.join(', ') || 'key order'})`)
    }
  }
  if (changed.length > 0) problems.push(`stale rows: ${changed.slice(0, 10).join('; ')}${changed.length > 10 ? ` (+${changed.length - 10})` : ''}`)
  return problems.map((problem) => `${file}: ${problem}`)
}

if (flags.check) {
  const failures = []
  const targets = [
    { label: 'perrylink-dsh-kit', file: kitOut, optional: false },
    { label: 'dsh-plugin-portal', file: portalOut, optional: true },
  ]
  for (const target of targets) {
    const actual = readSnapshot(target.file)
    if (actual === null) {
      if (target.optional && !existsSync(dirname(target.file))) {
        if (!flags.quiet) console.log(`skip ${target.label}: ${dirname(target.file)} is not checked out`)
        continue
      }
      failures.push(`${target.file}: snapshot missing (run without --check to write it)`)
      continue
    }
    const drift = describeDrift(target.file, snapshot, actual)
    if (drift.length > 0) failures.push(...drift)
    else if (!flags.quiet) console.log(`ok   ${target.label}: snapshot matches the active roster (${plugins.length} entries)`)
  }
  if (failures.length > 0) {
    console.error(`gen-catalog: catalog snapshot is stale or inconsistent (${failures.length} problem(s)):`)
    for (const problem of failures) console.error(`  - ${problem}`)
    process.exit(1)
  }
  process.exit(0)
}

let wrote = 0
const writeSnapshot = (label, file) => {
  const parent = dirname(file)
  if (!existsSync(parent)) {
    console.log(`skip ${label}: ${parent} is not checked out (pass --${label === 'perrylink-dsh-kit' ? 'kit' : 'portal'}-out to write it elsewhere)`)
    return
  }
  writeFileSync(file, text)
  wrote += 1
  console.log(`wrote ${relative(process.cwd(), file) || file} (${plugins.length} entries)`)
}
writeSnapshot('perrylink-dsh-kit', kitOut)
writeSnapshot('dsh-plugin-portal', portalOut)

const groups = {}
for (const plugin of plugins) groups[plugin.group] = (groups[plugin.group] || 0) + 1
console.log(
  `${wrote} snapshot(s) from ${active.length} active family repos, count ${plugins.length}, groups ${JSON.stringify(groups)}, `
  + `tools ${plugins.reduce((total, plugin) => total + plugin.tools, 0)}, without Chinese summary ${plugins.filter((plugin) => !plugin.summary_zh).length}`,
)
