import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeTabularBytes, parseCsv } from './index.mjs'

test('decodeTabularBytes handles UTF-8 BOM, UTF-8, and GB18030 Chinese bytes without mojibake', () => {
  const utf8Bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('姓名,金额\n张三,100\n', 'utf8')])
  const r1 = decodeTabularBytes(utf8Bom)
  assert.equal(r1.encoding, 'utf-8-bom')
  assert.equal(r1.text.startsWith('姓名,金额'), true)

  // GB18030 bytes for "中文" (0xD6 0xD0 0xCE 0xC4)
  const gbBytes = Buffer.from([0xd6, 0xd0, 0xce, 0xc4])
  const r2 = decodeTabularBytes(gbBytes)
  assert.equal(r2.encoding, 'gb18030')
  assert.equal(r2.text, '中文')
})

test('parseCsv handles CRLF and quoted fields', () => {
  const rows = parseCsv('a,b\r\n"hello, ""world""",42\r\n')
  assert.deepEqual(rows, [
    ['a', 'b'],
    ['hello, "world"', '42'],
  ])
})
