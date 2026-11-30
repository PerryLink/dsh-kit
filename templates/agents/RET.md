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

- Do not develop new features here. Only security or install-breaking fixes.
- The README banner and npm deprecation message must name the successor.
- Keep the last published version installable; do not republish under a new name.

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
