#!/usr/bin/env node
// check-packs.mjs — the gate for the curated pack layer (packs/packs.json).
//
// The mainline roster in plugins.txt is deliberately complete (92 specs, 53 of
// them opt-in). Most people want 3-8 packages for the job in front of them, so
// packs/packs.json groups a task-sized selection over the roster. This script
// keeps that hand-maintained file honest:
//
//   1. exactly the 8 documented pack ids, in order, with zh/en titles and a summary;
//   2. 3-8 members per pack, valid npm specs, no duplicate inside a pack and no
//      package shared between packs;
//   3. every member is a real package: an active spec in plugins.txt or
//      family.txt, or an active, published entry in data/family.json. Retired
//      and unpublished packages fail;
//   4. install.sh / install.ps1 name this pack's id and the flag its installer uses;
//   5. both installers read members through scripts/pack-members.mjs and expose
//      the --pack / -Pack and --list-packs / -ListPacks entry points;
//   6. scripts/pack-members.mjs prints exactly the members packs.json lists.
//
// Zero dependencies, Node 22+, runnable from any directory:
//   node scripts/check-packs.mjs

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel) => readFileSync(join(root, rel), 'utf8').replace(/^\uFEFF/, '')
const failures = []

const REQUIRED_IDS = ['office', 'legal', 'finance', 'tender', 'research', 'compliance', 'foreign-trade', 'dev']
const SPEC = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0

// --- the two rosters, parsed the way the installers parse them -------------

function parseRoster(rel) {
  if (!existsSync(join(root, rel))) return null
  const entries = []
  for (const line of read(rel).split(/\r?\n/)) {
    if (/^\s*#/.test(line)) continue
    const spec = line.replace(/#.*/, '').trim()
    if (!spec) continue
    entries.push({ spec, optIn: /#\s*opt-in/.test(line), frozen: /FROZEN/.test(line) })
  }
  return entries
}

const pluginEntries = parseRoster('plugins.txt')
const familyEntries = parseRoster('family.txt')
if (pluginEntries === null) failures.push('plugins.txt is missing — the mainline roster is the pack source of truth')
const pluginMap = new Map((pluginEntries ?? []).map((entry) => [entry.spec, entry]))
const familySet = new Set((familyEntries ?? []).map((entry) => entry.spec))

// --- the full family registry (data/family.json) ---------------------------

let registry = null
const registryByName = new Map()
if (!existsSync(join(root, 'data', 'family.json'))) {
  failures.push('data/family.json is missing — the full family registry resolves pack members')
} else {
  try {
    registry = JSON.parse(read(join('data', 'family.json')))
  } catch (error) {
    failures.push('data/family.json does not parse: ' + error.message)
  }
  for (const entry of registry?.repos ?? []) {
    for (const key of [entry.npmName, entry.pkg, entry.name]) {
      if (key && !registryByName.has(key)) registryByName.set(key, entry)
    }
  }
}

// --- packs.json ------------------------------------------------------------

let doc = null
if (!existsSync(join(root, 'packs', 'packs.json'))) {
  failures.push('packs/packs.json is missing')
} else {
  try {
    doc = JSON.parse(read(join('packs', 'packs.json')))
  } catch (error) {
    failures.push('packs/packs.json does not parse: ' + error.message)
  }
}

if (doc) {
  if (doc.schema !== 'dsh-packs/1') failures.push('packs.json: schema is "' + doc.schema + '", expected "dsh-packs/1"')
  if (!Array.isArray(doc.packs)) {
    failures.push('packs.json: "packs" is not an array')
  } else {
    const ids = doc.packs.map((pack) => pack.id)
    if (ids.length !== REQUIRED_IDS.length || ids.some((id, index) => id !== REQUIRED_IDS[index])) {
      failures.push('packs.json: expected the ' + REQUIRED_IDS.length + ' pack ids [' + REQUIRED_IDS.join(', ') + '] in order, got [' + ids.join(', ') + ']')
    }
  }
}

// --- per-pack checks -------------------------------------------------------

const table = []
const owners = new Map()
const knownPacks = Array.isArray(doc?.packs) ? doc.packs : []

for (const pack of knownPacks) {
  const id = typeof pack.id === 'string' ? pack.id : '(no id)'
  const where = 'packs.json: pack "' + id + '"'
  const memberCount = Array.isArray(pack.members) ? pack.members.length : 0

  if (!nonEmpty(pack.id) || !/^[a-z][a-z0-9-]*$/.test(pack.id)) failures.push(where + ': id must be lower-case kebab-case')
  if (!nonEmpty(pack.title_zh) || !/[\u4e00-\u9fff]/.test(pack.title_zh)) failures.push(where + ': title_zh is missing or not Chinese')
  if (!nonEmpty(pack.title_en)) failures.push(where + ': title_en is missing')
  if (!nonEmpty(pack.summary)) failures.push(where + ': summary is missing')
  if (pack.summary_en !== undefined && !nonEmpty(pack.summary_en)) failures.push(where + ': summary_en is empty')
  if (!Array.isArray(pack.members)) {
    failures.push(where + ': members is not an array')
  } else if (memberCount < 3 || memberCount > 8) {
    failures.push(where + ': has ' + memberCount + ' members, expected 3-8')
  }

  const seen = new Set()
  const categories = { default: 0, optIn: 0, family: 0, registry: 0 }
  for (const member of Array.isArray(pack.members) ? pack.members : []) {
    if (!nonEmpty(member)) {
      failures.push(where + ': contains an empty member')
      continue
    }
    if (!SPEC.test(member)) failures.push(where + ': "' + member + '" is not a valid npm spec')
    if (seen.has(member)) failures.push(where + ': "' + member + '" is listed twice')
    seen.add(member)

    const pluginEntry = pluginMap.get(member)
    const inFamilyTxt = familySet.has(member)
    const registryEntry = registryByName.get(member)
    if (!pluginEntry && !inFamilyTxt && !registryEntry) {
      failures.push(where + ': "' + member + '" is in neither plugins.txt, family.txt nor data/family.json')
    }
    if (registryEntry?.status === 'retired') failures.push(where + ': "' + member + '" is retired and must not be in a pack')
    if (registryEntry?.npm && registryEntry.npm.published === false) failures.push(where + ': "' + member + '" is not published to npm')

    if (pluginEntry) categories[pluginEntry.optIn ? 'optIn' : 'default'] += 1
    else if (inFamilyTxt) categories.family += 1
    else categories.registry += 1

    if (!owners.has(member)) owners.set(member, [])
    owners.get(member).push(id)
  }

  const install = pack.install ?? {}
  if (install.sh !== './install-all.sh --pack ' + pack.id) failures.push(where + ': install.sh must be "./install-all.sh --pack ' + pack.id + '"')
  if (install.ps1 !== '.\\install-all.ps1 -Pack ' + pack.id) failures.push(where + ': install.ps1 must be ".\\install-all.ps1 -Pack ' + pack.id + '"')

  table.push({ id, count: memberCount, title: pack.title_en ?? '', categories })
}

for (const [member, ids] of owners) {
  if (ids.length > 1) failures.push('packs.json: "' + member + '" is shared by ' + ids.join(' and ') + ' — packs must not overlap')
}

// --- the helper and both installers must agree with packs.json -------------

const helperPath = join(root, 'scripts', 'pack-members.mjs')
function helper(args) {
  return execFileSync(process.execPath, [helperPath, ...args], { encoding: 'utf8' }).replace(/\s+$/, '')
}

for (const pack of knownPacks) {
  const expected = (pack.members ?? []).join('\n')
  try {
    const actual = helper([pack.id])
    if (actual !== expected) failures.push('scripts/pack-members.mjs prints different members for "' + pack.id + '" than packs.json')
  } catch (error) {
    failures.push('scripts/pack-members.mjs failed for "' + pack.id + '": ' + error.message)
  }
}
try {
  const listed = helper(['--list'])
  for (const id of REQUIRED_IDS) {
    if (!listed.includes(id)) failures.push('scripts/pack-members.mjs --list does not show "' + id + '"')
  }
} catch (error) {
  failures.push('scripts/pack-members.mjs --list failed: ' + error.message)
}

const installers = [
  ['install-all.sh', ['pack-members.mjs', '--pack', '--list-packs']],
  ['install-all.ps1', ['pack-members.mjs', '-Pack', '-ListPacks']],
]
for (const [file, needles] of installers) {
  if (!existsSync(join(root, file))) {
    failures.push(file + ' is missing')
    continue
  }
  const text = read(file)
  for (const needle of needles) {
    if (!text.includes(needle)) failures.push(file + ' does not expose the pack layer ("' + needle + '" not found)')
  }
}

// --- report ----------------------------------------------------------------

if (table.length > 0) {
  console.log('check-packs: curated packs')
  for (const row of table) {
    const source = 'default ' + row.categories.default + ' / opt-in ' + row.categories.optIn +
      ' / family ' + row.categories.family + ' / registry ' + row.categories.registry
    console.log('  ' + row.id.padEnd(14) + ' ' + String(row.count).padStart(2) + ' members  ' + row.title.padEnd(24) + ' ' + source)
  }
}

if (failures.length > 0) {
  console.error('check-packs: ' + failures.length + ' failure(s)')
  for (const failure of failures) console.error('  - ' + failure)
  process.exit(1)
}

const total = knownPacks.reduce((sum, pack) => sum + (pack.members?.length ?? 0), 0)
console.log('check-packs: ok — ' + knownPacks.length + ' packs / ' + total + ' members, 3-8 each and no duplicates; ' +
  'every member is active and resolvable through plugins.txt, family.txt or data/family.json; ' +
  'install commands and both installers agree with pack-members.mjs.')
