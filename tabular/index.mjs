/**
 * WP-09a: Shared GB18030 / UTF-8 tabular text decoder & RFC 4180 CSV parser (`perrylink-dsh-kit/tabular`).
 * Zero external runtime dependencies; safe for Windows Chinese office exports (GB18030/GBK/UTF-8 BOM).
 */

/**
 * Decode raw bytes to UTF-8 string: strips UTF-8 BOM, tries strict UTF-8 first,
 * and falls back cleanly to `gb18030` (superset of GBK/GB2312).
 *
 * @param {Uint8Array | Buffer} bytes
 * @returns {{ text: string, encoding: 'utf-8' | 'utf-8-bom' | 'gb18030' }}
 */
export function decodeTabularBytes(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : Buffer.from(bytes)
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(buf.subarray(3))
    return { text, encoding: 'utf-8-bom' }
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buf)
    return { text, encoding: 'utf-8' }
  } catch {
    const text = new TextDecoder('gb18030', { fatal: false }).decode(buf)
    return { text, encoding: 'gb18030' }
  }
}

/**
 * Minimal RFC 4180 CSV parser handling CRLF/LF and quoted commas/quotes.
 *
 * @param {string} text
 * @returns {string[][]}
 */
export function parseCsv(text) {
  /** @type {string[][]} */
  const rows = []
  /** @type {string[]} */
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}
