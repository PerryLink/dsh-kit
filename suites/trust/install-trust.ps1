# Install the Trust Suite (four community packages) into a DSH profile.
# Usage: .\install-trust.ps1 [-Profile web]
param([string]$Profile = "web")
# The two GitHub-only packages (not on npm yet) are pinned to fixed commits:
# audit-log 0.3.0 adds CUA operation/approval evidence; review-inbox stays 0.2.0.
$specs = @(
  "dsh-auto-review",
  "dsh-permission-rules",
  "github:PerryLink/dsh-audit-log#85ad29dc99fe1812c23d47482025716e94cbd04b",
  "github:PerryLink/dsh-review-inbox#6f5677bc404a239f09cf6c697a0d3ae08f36e687"
)
$failed = @()
foreach ($spec in $specs) {
  Write-Host "== installing $spec =="
  dsh plugin --profile $Profile add $spec
  if ($LASTEXITCODE -ne 0) { $failed += $spec }
}
if ($failed.Count -gt 0) {
  Write-Error "These failed, install them manually: $($failed -join ' ')"
  exit 1
}
Write-Host "Trust Suite installed into profile '$Profile'."
