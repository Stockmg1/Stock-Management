# fix-git-refs.ps1
# Cleans up iCloud Drive conflict files inside .git/refs that break git.
# Run this whenever you see "fatal: bad object refs/heads/main 2"

$refsPath = Join-Path $PSScriptRoot ".git\refs"

Write-Host "Scanning for iCloud conflict files in: $refsPath" -ForegroundColor Cyan

$badFiles = Get-ChildItem -Path $refsPath -Recurse | Where-Object {
    $_.Name -match '\s\d+$' -or $_.Name -match '\(\d+\)$'
}

if ($badFiles.Count -eq 0) {
    Write-Host "No conflict files found. All clean!" -ForegroundColor Green
} else {
    foreach ($file in $badFiles) {
        Write-Host "Removing: $($file.FullName)" -ForegroundColor Yellow
        Remove-Item $file.FullName -Force
    }
    Write-Host "`nRemoved $($badFiles.Count) conflict file(s)." -ForegroundColor Green
}

# Also remove any stale lock files in remotes
$lockFiles = Get-ChildItem -Path ".git\refs\remotes" -Recurse -Filter "*.lock" -ErrorAction SilentlyContinue
foreach ($lock in $lockFiles) {
    Write-Host "Removing lock: $($lock.FullName)" -ForegroundColor Yellow
    Remove-Item $lock.FullName -Force
}

Write-Host "`nRunning git fsck..." -ForegroundColor Cyan
git fsck --no-progress 2>&1

Write-Host "`nDone! You can now run: git pull --tags origin main" -ForegroundColor Green
