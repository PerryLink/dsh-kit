import test from 'node:test'
import assert from 'node:assert/strict'
import { inspectSource } from './check-dsh04-and-node22.mjs'

test('blocks Node 24-only V8 APIs when targeting Node 22', () => {
  const res = inspectSource(
    'const safe = RegExp.escape(x); if (Error.isError(e)) {} using h = open();',
    'src/index.js',
    { relaxesNode22: true },
  )
  assert.ok(res.errors.some((e) => e.includes('node24-regexp-escape')))
  assert.ok(res.errors.some((e) => e.includes('node24-error-iserror')))
  assert.ok(res.errors.some((e) => e.includes('node24-using-decl')))
})

test('blocks raw JS boolean bindings in node:sqlite on Node 22 and warns on ExperimentalWarning', () => {
  const bad = inspectSource(
    "import { DatabaseSync } from 'node:sqlite'\nstmt.run(id, true)",
    'src/db.js',
    { relaxesNode22: true },
  )
  assert.ok(bad.errors.some((e) => e.includes('node22-sqlite-boolean')))
  assert.ok(bad.warnings.some((w) => w.includes('node22-sqlite-warning')))

  const good = inspectSource(
    "import { DatabaseSync } from 'node:sqlite'\n// NODE_NO_WARNINGS handled by wrapper\nstmt.run(id, flag ? 1 : 0)",
    'src/db.js',
    { relaxesNode22: true },
  )
  assert.equal(good.errors.length, 0)
  assert.equal(good.warnings.length, 0)
})
