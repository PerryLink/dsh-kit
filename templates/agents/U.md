# {{name}} — repository instructions

Read first: this file is the contract for any agent or human editing this repository.
Stable rules only — do not add drifting counts or dated measurements here.

## Layout

{{layout}}

## Commands

Run from the repository root; every command below is declared in package.json.

```
{{commands}}
```

## Gate

{{gate_text}}

## Invariants

- User data and data integrity come first; never trade them for refactors or convenience.
- Every registration goes through an effect that returns a disposer; no dangling timers or listeners.
- Caches are bounded and documented; long-session growth is capped.
- Reuse DSH primitives instead of re-implementing them.
- Invalid input or corrupt data fails loudly with a readable error.

{{tier_section}}
## Language and comments

- Code, identifiers, comments, logs, commit messages and PR text: English.
- Domain rule content, Chinese-language docs and README.zh files may stay in Chinese.
- No repeating comments, no commented-out code; keep only non-obvious rationale.

## Temporary files

Write temporary files only under ./.tmp (gitignored) and delete them after use.

## Release

{{release}}


## Editing this file

Keep this file short and stable. Add rules only when they are verified against this checkout.
Update the Commands section when package.json scripts change.
