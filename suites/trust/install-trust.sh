#!/usr/bin/env sh
# Install the Trust Suite (four community packages) into a DSH profile.
# Usage: ./install-trust.sh [profile]
set -u
PROFILE="${1:-web}"
# The two GitHub-only packages (not on npm yet) are pinned to fixed commits:
# audit-log 0.3.0 adds CUA operation/approval evidence; review-inbox stays 0.2.0.
SPECS="dsh-auto-review dsh-permission-rules github:PerryLink/dsh-audit-log#85ad29dc99fe1812c23d47482025716e94cbd04b github:PerryLink/dsh-review-inbox#6f5677bc404a239f09cf6c697a0d3ae08f36e687"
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
