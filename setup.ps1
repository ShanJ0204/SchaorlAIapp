# ScholarMatchAI Complete Setup Script
Write-Host "🚀 Setting up ScholarMatchAI..." -ForegroundColor Cyan

# Check if Docker is running
Write-Host "🐳 Checking Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Download from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Start Docker services
Write-Host "🔧 Starting Docker services..." -ForegroundColor Yellow
docker-compose up -d

# Wait for services to be ready
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Install root dependencies
Write-Host "📦 Installing root dependencies..." -ForegroundColor Yellow
npm install

# Install web app dependencies
Write-Host "🌐 Setting up web application..." -ForegroundColor Yellow
cd apps/web
npm install
cd ../..

# Setup database
Write-Host "🗄️ Setting up database..." -ForegroundColor Yellow
npm run db:migrate:new

# Seed database with test data
Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
npm run db:seed

# Verify setup
Write-Host "🧪 Verifying setup..." -ForegroundColor Yellow

# Check API
Write-Host "Checking API..." -ForegroundColor Gray
$apiCheck = try { 
    Invoke-RestMethod -Uri "http://localhost:4000/graphql" -Method POST -Body '{"query":"{ __schema { types { name } } }"}' -ContentType "application/json" -TimeoutSec 5
    $true 
} catch { $false }

if ($apiCheck) {
    Write-Host "✅ API is responding" -ForegroundColor Green
} else {
    Write-Host "⚠️ API not ready yet (this is normal on first run)" -ForegroundColor Yellow
}

# Check ML Service
Write-Host "Checking ML Service..." -ForegroundColor Gray
$mlCheck = try { 
    Invoke-RestMethod -Uri "http://localhost:8000/health" -TimeoutSec 5
    $true 
} catch { $false }

if ($mlCheck) {
    Write-Host "✅ ML Service is responding" -ForegroundColor Green
} else {
    Write-Host "⚠️ ML Service not ready yet (this is normal on first run)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start the development servers:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Access the applications:" -ForegroundColor White
Write-Host "   • API GraphQL Playground: http://localhost:4000/graphql" -ForegroundColor Gray
Write-Host "   • Web App: http://localhost:3000" -ForegroundColor Gray
Write-Host "   • ML Service Docs: http://localhost:8000/docs" -ForegroundColor Gray
Write-Host "   • Mobile App: Use Expo Go with QR code" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test the complete flow:" -ForegroundColor White
Write-Host "   • Register a new student account" -ForegroundColor Gray
Write-Host "   • Complete your profile" -ForegroundColor Gray
Write-Host "   • Browse AI-matched scholarships" -ForegroundColor Gray
Write-Host "   • Apply to scholarships" -ForegroundColor Gray
Write-Host ""
Write-Host "Happy coding! 🚀" -ForegroundColor Magenta