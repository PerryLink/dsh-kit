#!/usr/bin/env node
// pack-members.mjs — print one curated pack from packs/packs.json.
//
// The installers call this instead of carrying a package list of their own:
// scripts/check-parity.mjs fails when install-all.sh or install-all.ps1
// hard-codes a spec, and scripts/check-packs.mjs compares this output with
// packs.json so the CLI and the data cannot drift.
//
//   node scripts/pack-members.mjs <pack-id>   one npm spec per line (installers)
//   node scripts/pack-members.mjs --list      human-readable pack index
//
// Zero dependencies. Exits 1 for an unknown pack or an unreadable packs.json.

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packsFile = join(root, 'packs', 'packs.json')

let packs
try {
  const doc = JSON.parse(readFileSync(packsFile, 'utf8').replace(/^\uFEFF/, ''))
  if (!Array.isArray(doc.packs)) throw new Error('packs/packs.json has no "packs" array')
  packs = doc.packs
} catch (error) {
  console.error(`pack-members: cannot read packs/packs.json: ${error.message}`)
  process.exit(1)
}

const arg = process.argv[2]
if (!arg || arg === '--help' || arg === '-h') {
  console.error('usage: node scripts/pack-members.mjs <pack-id> | --list')
  process.exit(arg ? 0 : 1)
}

if (arg === '--list') {
  const width = Math.max(...packs.map((pack) => pack.id.length))
  for (const pack of packs) {
    const count = Array.isArray(pack.members) ? pack.members.length : 0
    console.log(`${pack.id.padEnd(width)}  ${pack.title_en ?? ''}  (${count} packages)`)
    console.log(`  ${(pack.members ?? []).join(', ')}`)
  }
  process.exit(0)
}

const pack = packs.find((candidate) => candidate.id === arg)
if (!pack) {
  console.error(`pack-members: unknown pack "${arg}" (known: ${packs.map((candidate) => candidate.id).join(', ')})`)
  process.exit(1)
}
if (!Array.isArray(pack.members) || pack.members.length === 0) {
  console.error(`pack-members: pack "${arg}" has no members`)
  process.exit(1)
}

console.log(pack.members.join('\n'))
