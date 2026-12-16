#!/usr/bin/env sh
# Install the Trust Suite (four community packages) into a DSH profile.
# Usage: ./install-trust.sh [profile]
set -u
PROFILE="${1:-web}"
SPECS="dsh-auto-review dsh-permission-rules github:PerryLink/dsh-audit-log github:PerryLink/dsh-review-inbox"
failed=""
for spec in $SPECS; do
  echo "== installing $spec =="
  dsh plugin --profile "$PROFILE" add "$spec" || failed="$failed $spec"
done
if [ -n "$failed" ]; then
  echo "These failed, install them manually:$failed" >&2
  exit 1
fi
echo "Trust Suite installed into profile '$PROFILE'."
