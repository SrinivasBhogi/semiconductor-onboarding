# ChipWorks Setup Script
# Run this after installing Node.js 18+

Write-Host "ChipWorks Semiconductor Onboarding Setup" -ForegroundColor Cyan
Write-Host "=========================================`n" -ForegroundColor Cyan

# Check node
$nodeVersion = node --version 2>$null
if (-not $nodeVersion) {
    Write-Host "ERROR: Node.js not found." -ForegroundColor Red
    Write-Host "Please install Node.js 18+ from: https://nodejs.org/en/download" -ForegroundColor Yellow
    Write-Host "Then restart this terminal and run setup.ps1 again." -ForegroundColor Yellow
    exit 1
}

Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green

# Install dependencies
Write-Host "`nInstalling dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { Write-Host "npm install failed" -ForegroundColor Red; exit 1 }

# Generate Prisma client
Write-Host "`nGenerating Prisma client..." -ForegroundColor Cyan
npx prisma generate
if ($LASTEXITCODE -ne 0) { Write-Host "Prisma generate failed" -ForegroundColor Red; exit 1 }

# Push database schema
Write-Host "`nCreating database..." -ForegroundColor Cyan
npx prisma db push
if ($LASTEXITCODE -ne 0) { Write-Host "Database setup failed" -ForegroundColor Red; exit 1 }

# Seed database
Write-Host "`nSeeding demo data..." -ForegroundColor Cyan
npx ts-node -P tsconfig.seed.json prisma/seed.ts
if ($LASTEXITCODE -ne 0) { Write-Host "Seed failed" -ForegroundColor Red; exit 1 }

Write-Host "`nSetup complete!" -ForegroundColor Green
Write-Host "Run: npm run dev" -ForegroundColor Cyan
Write-Host "Open: http://localhost:3000`n" -ForegroundColor Cyan
Write-Host "Demo credentials:" -ForegroundColor Yellow
Write-Host "  Admin:    admin@chipworks.com / Admin@1234"
Write-Host "  Customer: techdesign@nanocore.io / Customer@1"
