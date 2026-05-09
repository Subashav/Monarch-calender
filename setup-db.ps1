# CalendrHub Database Setup Script
# Run this script: .\setup-db.ps1

Write-Host "🚀 CalendrHub Database Setup" -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Green
Write-Host ""

# Function to update .env.local
function Update-EnvFile {
    param(
        [string]$DatabaseUrl
    )
    
    $envContent = Get-Content .env.local -Raw
    $envContent = $envContent -replace 'DATABASE_URL=.*', "DATABASE_URL=`"$DatabaseUrl`""
    Set-Content .env.local $envContent
}

# Check for environment variable for Neon
if ($env:NEON_URL) {
    Write-Host "☁️  Using Neon PostgreSQL..." -ForegroundColor Cyan
    Update-EnvFile $env:NEON_URL
    Write-Host "✅ Neon configured!" -ForegroundColor Green
}
else {
    Write-Host "📝 Setting up SQLite for development..." -ForegroundColor Yellow
    Write-Host ""
    
    Update-EnvFile "file:./dev.db"
    Write-Host "✅ SQLite configured!" -ForegroundColor Green
}

Write-Host ""
Write-Host "📦 Running Prisma migrations..." -ForegroundColor Cyan
npm run prisma:migrate

Write-Host ""
Write-Host "📚 Generating Prisma client..." -ForegroundColor Cyan
npm run prisma:generate

Write-Host ""
Write-Host "✨ Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  - View data: npm run db:studio" -ForegroundColor White
Write-Host "  - Run app: npm run dev" -ForegroundColor White
Write-Host ""
