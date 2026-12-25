# DSH 0.4 Locale & `.dsh/tmp/<runId>/` 24h TTL Specification

## 1. Locale Fallback & 3-Point Gate (`locale/zh.json`)

DSH `>=0.4.0` resolves plugin locale manifests along the fallback chain:

`zh-Hans-CN → zh-hans-cn → zh-hans → zh → en`

All PerryLink DSH plugins MUST ship `locale/zh.json` (not `locale/zh-CN.json`) and satisfy all three gates:

1. **`package.json` exports & files**: Declare `"./locale/*.json": "./locale/*.json"` (or explicit `"./locale/zh.json"`) in `exports` and include `"locale/*.json"` in `files`.
2. **Runtime language tag normalization**: Any runtime locale lookup normalizes incoming BCP 47 tags via `tag.toLowerCase().split('-')[0]` before lookup, falling back to `'en'`.
3. **Static `meta.detail` existence check**: CI / `scripts/gate.mjs` MUST verify that if `meta.detail` is set in `locale/en.json` or `locale/zh.json`, the target file exists inside the package root (a missing path triggers `DetailFailure invalid` with no `README.md` fallback).

## 2. Ephemeral Scratch Directory (`.dsh/tmp/<runId>/` 24h TTL)

Plugins that materialize intermediate artifacts (large diffs, extracted tables, converted documents, or cross-plugin `perrylink.envelope/v1` payloads) MUST write them under `.dsh/tmp/<runId>/` inside the workspace or plugin data root rather than scattering files in the repository root or OS temp directory.

- **Manifest declaration**: Declare `storage: { tmpTtlHours: 24, dirs: [".dsh/tmp"], dbFiles: [...] }` in plugin documentation/metadata where applicable.
- **Startup sweep**: On plugin activation (`apply()`), remove `.dsh/tmp/<runId>/` directories whose mtime is older than 24 hours (`tmpTtlHours`), ignoring `ENOENT`/`EBUSY` safely.
- **Permissions & Windows NTFS caveat**:
  - On POSIX systems (Linux/macOS), create `.dsh/tmp/<runId>/` with mode `0o700` and sensitive files with `0o600`.
  - **Windows NTFS caveat**: Node.js `fs.chmod` / POSIX mode `0600` is ignored on Windows NTFS; isolation on Windows relies on the user profile directory's default NTFS ACL (`%USERPROFILE%` / workspace owner ACL). Never claim POSIX `0600` enforces multi-user secrecy on Windows shared folders.
