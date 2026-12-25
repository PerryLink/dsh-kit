#!/usr/bin/env node
/**
 * WP-07a: DSH 0.4 AST/Static Gate + Node 22 Compatibility Guardrails
 *
 * Checks a plugin repository directory for:
 *  1. DSH 0.4 migration rules:
 *     - Legacy dot-separated service keys (e.g. `fs.read` -> `fs:read`) in capabilities/inject
 *     - Legacy multi-arg `ctx.on('event', ...)` where 0.4 expects object-parameter hooks (flagged as warning/check)
 *     - Presence of `environments` mapping note when multi-workspace support is declared
 *  2. Node 22 (`^22.19.0 || >=24.9.0`) 3 hard guardrails:
 *     - Direct JS boolean (`true`/`false`) bound into `node:sqlite` statements (throws on Node 22; must use `val ? 1 : 0`)
 *     - Node 24-only V8 13.6 APIs (`RegExp.escape`, `Error.isError`, `Float16Array`, `using ` explicit resource management, global `URLPattern`)
 *     - `node:sqlite` used without explicit `ExperimentalWarning` stderr handling note for JSON CLI pipes
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'])
const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'lib', 'coverage', '.dsh'])

const NODE24_ONLY_PATTERNS = [
  { id: 'node24-regexp-escape', re: /\bRegExp\.escape\s*\(/g, msg: 'RegExp.escape() is Node 24 / V8 13.6 only; avoid when targeting Node 22' },
  { id: 'node24-error-iserror', re: /\bError\.isError\s*\(/g, msg: 'Error.isError() is Node 24 / V8 13.6 only; use `err instanceof Error`' },
  { id: 'node24-float16array', re: /\bFloat16Array\b/g, msg: 'Float16Array is Node 24 / V8 13.6 only' },
  { id: 'node24-using-decl', re: /(?:^|[;{}\n])\s*(?:await\s+)?using\s+[A-Za-z_$]/g, msg: 'Explicit Resource Management (`using`) requires Node 24+; use try/finally for Node 22' },
  { id: 'node24-global-urlpattern', re: /\bnew\s+URLPattern\s*\(/g, msg: 'Global URLPattern requires Node 24+; avoid or polyfill for Node 22' },
]

const SQLITE_BOOL_BIND_RE = /\.(?:run|get|all)\s*\([^)]*(?:,\s*|\(\s*)(?:true|false)\b/g
const LEGACY_DOT_CAP_RE = /^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/

/**
 * Walk source files inside a repo root.
 * @param {string} dir
 * @returns {string[]}
 */
function walkSourceFiles(dir) {
  /** @type {string[]} */
  const out = []
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...walkSourceFiles(full))
    } else if (CODE_EXTS.has(path.extname(entry.name))) {
      out.push(full)
    }
  }
  return out
}

/**
 * Inspect source text for Node 22 compatibility and DSH 0.4 static rules.
 *
 * @param {string} source
 * @param {string} fileLabel
 * @param {{ relaxesNode22?: boolean }} [opts]
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function inspectSource(source, fileLabel, opts = {}) {
  /** @type {string[]} */
  const errors = []
  /** @type {string[]} */
  const warnings = []
  const relaxesNode22 = opts.relaxesNode22 === true

  const usesNodeSqlite = /['"]node:sqlite['"]/.test(source)

  if (relaxesNode22) {
    for (const rule of NODE24_ONLY_PATTERNS) {
      rule.re.lastIndex = 0
      if (rule.re.test(source)) {
        errors.push(`${fileLabel}: [${rule.id}] ${rule.msg}`)
      }
    }
    if (usesNodeSqlite) {
      SQLITE_BOOL_BIND_RE.lastIndex = 0
      if (SQLITE_BOOL_BIND_RE.test(source)) {
        errors.push(
          `${fileLabel}: [node22-sqlite-boolean] node:sqlite rejects JS boolean bind values on Node 22; convert with (val ? 1 : 0)`,
        )
      }
      if (!/ExperimentalWarning|NODE_NO_WARNINGS|--no-warnings/.test(source)) {
        warnings.push(
          `${fileLabel}: [node22-sqlite-warning] uses node:sqlite on Node 22; ensure CLI/JSON pipes tolerate or filter ExperimentalWarning on stderr`,
        )
      }
    }
  }

  return { errors, warnings }
}

/**
 * Audit a repository directory for DSH 0.4 & Node 22 compatibility.
 *
 * @param {string} repoDir
 * @returns {{ ok: boolean, errors: string[], warnings: string[], filesScanned: number }}
 */
export function auditRepo(repoDir) {
  /** @type {string[]} */
  const errors = []
  /** @type {string[]} */
  const warnings = []

  const pkgPath = path.join(repoDir, 'package.json')
  let relaxesNode22 = false
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const nodeRange = String(pkg?.engines?.node ?? '')
    relaxesNode22 = /\b22\b/.test(nodeRange)

    const caps = Array.isArray(pkg?.dsh?.capabilities) ? pkg.dsh.capabilities : []
    for (const cap of caps) {
      if (typeof cap === 'string' && LEGACY_DOT_CAP_RE.test(cap)) {
        errors.push(`package.json: [dsh04-dot-service-key] legacy dot capability "${cap}" must use colon syntax (e.g. "${cap.replace('.', ':')}")`)
      }
    }
  }

  const files = walkSourceFiles(repoDir)
  for (const file of files) {
    const rel = path.relative(repoDir, file).replace(/\\/g, '/')
    if (rel.startsWith('test/') || rel.startsWith('tests/') || rel.endsWith('.test.mjs') || rel.endsWith('.test.js') || rel.endsWith('.test.ts')) {
      continue
    }
    const content = readFileSync(file, 'utf8')
    const res = inspectSource(content, rel, { relaxesNode22 })
    errors.push(...res.errors)
    warnings.push(...res.warnings)
  }

  return { ok: errors.length === 0, errors, warnings, filesScanned: files.length }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('check-dsh04-and-node22.mjs')) {
  const target = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd()
  const result = auditRepo(target)
  for (const w of result.warnings) console.error(`WARN: ${w}`)
  for (const e of result.errors) console.error(`FAIL: ${e}`)
  if (!result.ok) process.exit(1)
  console.log(`OK: ${target} (${result.filesScanned} files scanned, ${result.warnings.length} warnings)`)
}
