#!/usr/bin/env sh
# Install the Trust Suite (four community packages) into a DSH profile.
# Usage: ./install-trust.sh [profile]
set -u
PROFILE="${1:-web}"
# All four packages are on npm as of 2026-12-19 (audit-log 0.3.1, review-inbox 0.2.1).
SPECS="dsh-auto-review dsh-permission-rules dsh-audit-log dsh-review-inbox"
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
