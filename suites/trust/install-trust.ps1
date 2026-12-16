# Install the Trust Suite (four community packages) into a DSH profile.
# Usage: .\install-trust.ps1 [-Profile web]
param([string]$Profile = "web")
$specs = @(
  "dsh-auto-review",
  "dsh-permission-rules",
  "github:PerryLink/dsh-audit-log",
  "github:PerryLink/dsh-review-inbox"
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
