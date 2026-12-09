#!/usr/bin/env sh
# install-all.sh — install the PerryLink DSH plugins listed in plugins.txt.
# Usage:
#   ./install-all.sh [profile] [--include-checkers]   (default profile: web)
#   ./install-all.sh --pack <id> [profile]            (install one curated pack)
#   ./install-all.sh --list-packs                     (show the curated packs)
#
# The roster is plugins.txt next to this script. Do not inline a package list
# here: scripts/check-parity.mjs fails when either installer hard-codes one, and
# holds the five READMEs' counts to the same file.
#
# --pack <id> installs only that pack's members, for people who need one task
# done instead of all 95 roster specs. The member lists live in packs/packs.json
# and are read through scripts/pack-members.mjs, so this script stays list-free.
# Packs may include opt-in checkers: choosing a pack is an explicit request for
# them, so --include-checkers is not needed. scripts/check-packs.mjs validates
# the file and holds the install commands to it.
#
# Retired packages are not in plugins.txt, so this never installs them. Frozen
# packages are, and are installed — a trailing "# ..." comment on their line
# marks them; it is stripped here and counted for the summary below.
#
# Lines marked `# opt-in` are skipped unless --include-checkers is passed. The 53
# compliance checkers are marked that way: they are roster plugins and the counts
# include them, but a starter pack that silently installs 95 packages is not a
# starter pack.
set -u

SCRIPT_DIR=$(dirname "$0")
PROFILE="web"
INCLUDE_CHECKERS=0
PACK=""
LIST_PACKS=0
while [ $# -gt 0 ]; do
  case "$1" in
    --include-checkers) INCLUDE_CHECKERS=1 ;;
    --pack)
      if [ $# -lt 2 ]; then
        echo "--pack needs a pack id; run --list-packs to see them." >&2
        exit 2
      fi
      PACK="$2"
      shift
      ;;
    --pack=*) PACK="${1#--pack=}" ;;
    --list-packs) LIST_PACKS=1 ;;
    *) PROFILE="$1" ;;
  esac
  shift
done

PACK_HELPER="$SCRIPT_DIR/scripts/pack-members.mjs"

if [ "$LIST_PACKS" -eq 1 ]; then
  command -v node >/dev/null 2>&1 || { echo "node is required to read packs/packs.json" >&2; exit 1; }
  exec node "$PACK_HELPER" --list
fi

if [ -n "$PACK" ]; then
  command -v node >/dev/null 2>&1 || { echo "node is required to read packs/packs.json" >&2; exit 1; }
  if ! members=$(node "$PACK_HELPER" "$PACK"); then
    echo "Unknown pack '$PACK'; run --list-packs to see the curated packs." >&2
    exit 2
  fi
  failed=""
  count=0
  for plugin in $members; do
    count=$((count + 1))
    echo "== installing $plugin =="
    dsh plugin --profile "$PROFILE" add "$plugin" || failed="$failed $plugin"
  done
  if [ -z "$failed" ]; then
    echo "All $count plugins from pack '$PACK' installed into profile '$PROFILE'."
  else
    echo "These failed, install them manually:$failed"
    exit 1
  fi
  exit 0
fi

ROSTER="$SCRIPT_DIR/plugins.txt"
if [ ! -f "$ROSTER" ]; then
  echo "plugins.txt not found next to this script: $ROSTER" >&2
  exit 1
fi

failed=""
count=0
frozen=0
while IFS= read -r line; do
  # opt-in lines are skipped unless asked for, checked before the comment goes
  if [ "$INCLUDE_CHECKERS" -eq 0 ]; then
    case "$line" in *'# opt-in'*) continue ;; esac
  fi
  # drop a trailing "# ..." status comment, then surrounding whitespace
  line="${line%%#*}"
  plugin=$(printf '%s' "$line" | tr -d ' \t\r')
  [ -n "$plugin" ] || continue
  count=$((count + 1))
  echo "== installing $plugin =="
  dsh plugin --profile "$PROFILE" add "$plugin" || failed="$failed $plugin"
done < "$ROSTER"

# report the frozen count from the roster's own marks, for the summary only
frozen=$(grep -c 'FROZEN' "$ROSTER" 2>/dev/null || echo 0)
skipped=$(grep -c '# opt-in' "$ROSTER" 2>/dev/null || echo 0)

if [ -z "$failed" ]; then
  echo "All $count plugins installed into profile '$PROFILE' ($frozen of them frozen — see plugins.txt)."
  if [ "$INCLUDE_CHECKERS" -eq 0 ] && [ "$skipped" -gt 0 ]; then
    echo "$skipped opt-in plugins were skipped; pass --include-checkers to install them too (see plugins.txt)."
  fi
else
  echo "These failed, install them manually:$failed"
  exit 1
fi
