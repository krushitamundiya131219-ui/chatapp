Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cleaning Project for Final Submission" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Delete node_modules
if (Test-Path "node_modules") {
    Write-Host "📦 Deleting node_modules..." -ForegroundColor Yellow
    Remove-Item -Path "node_modules" -Recurse -Force
    Write-Host "   ✅ node_modules deleted" -ForegroundColor Green
} else {
    Write-Host "   ⏭️  node_modules not found" -ForegroundColor Gray
}

# Delete .env file (secrets)
if (Test-Path ".env") {
    Write-Host "🔐 Deleting .env file..." -ForegroundColor Yellow
    Remove-Item -Path ".env" -Force
    Write-Host "   ✅ .env deleted" -ForegroundColor Green
} else {
    Write-Host "   ⏭️  .env not found" -ForegroundColor Gray
}

# Delete SQLite database
if (Test-Path "server\data.sqlite") {
    Write-Host "🗄️  Deleting SQLite database..." -ForegroundColor Yellow
    Remove-Item -Path "server\data.sqlite" -Force
    Write-Host "   ✅ data.sqlite deleted" -ForegroundColor Green
} else {
    Write-Host "   ⏭️  data.sqlite not found" -ForegroundColor Gray
}

# Delete any .sqlite files
$sqliteFiles = Get-ChildItem -Path . -Filter "*.sqlite" -Recurse
if ($sqliteFiles.Count -gt 0) {
    Write-Host "🗄️  Deleting all .sqlite files..." -ForegroundColor Yellow
    $sqliteFiles | ForEach-Object { Remove-Item $_.FullName -Force }
    Write-Host "   ✅ All .sqlite files deleted" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cleanup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
