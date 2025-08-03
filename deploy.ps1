# ScholarMatchAI Production Deployment Script
Write-Host "🚀 Deploying ScholarMatchAI to Production..." -ForegroundColor Cyan

# Check if Docker is running
Write-Host "🐳 Checking Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found. Please install Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Check if production environment file exists
if (-not (Test-Path "apps/api/.env.prod")) {
    Write-Host "❌ Production environment file not found!" -ForegroundColor Red
    Write-Host "Please configure apps/api/.env.prod with your production settings" -ForegroundColor Yellow
    exit 1
}

Write-Host "⚠️  IMPORTANT: Make sure you've updated the following in apps/api/.env.prod:" -ForegroundColor Yellow
Write-Host "   - DB_PASSWORD (use a strong password)" -ForegroundColor Gray
Write-Host "   - JWT_SECRET (32+ character secure key)" -ForegroundColor Gray
Write-Host "   - Notification service keys (if enabling)" -ForegroundColor Gray
Write-Host ""

$continue = Read-Host "Continue with deployment? (y/N)"
if ($continue -ne "y" -and $continue -ne "Y") {
    Write-Host "Deployment cancelled." -ForegroundColor Yellow
    exit 0
}

# Stop any existing containers
Write-Host "🛑 Stopping existing containers..." -ForegroundColor Yellow
docker-compose -f docker-compose.prod.yml down

# Pull latest images
Write-Host "📥 Pulling latest images..." -ForegroundColor Yellow
docker-compose -f docker-compose.prod.yml pull

# Build and start services
Write-Host "🔨 Building and starting services..." -ForegroundColor Yellow
docker-compose -f docker-compose.prod.yml up -d --build

# Wait for services to be ready
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Run database migrations
Write-Host "🗄️ Running database migrations..." -ForegroundColor Yellow
docker-compose -f docker-compose.prod.yml exec -T api npm run db:migrate

# Seed database with initial data
Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
docker-compose -f docker-compose.prod.yml exec -T api npm run db:seed

# Health check
Write-Host "🏥 Performing health checks..." -ForegroundColor Yellow

# Check API health
$apiHealth = try {
    $response = Invoke-RestMethod -Uri "http://localhost/api/health" -TimeoutSec 10
    $true
} catch {
    $false
}

if ($apiHealth) {
    Write-Host "✅ API is healthy" -ForegroundColor Green
} else {
    Write-Host "⚠️ API health check failed" -ForegroundColor Red
}

# Check web app
$webHealth = try {
    $response = Invoke-WebRequest -Uri "http://localhost" -TimeoutSec 10
    $response.StatusCode -eq 200
} catch {
    $false
}

if ($webHealth) {
    Write-Host "✅ Web app is healthy" -ForegroundColor Green
} else {
    Write-Host "⚠️ Web app health check failed" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Your ScholarMatchAI platform is now running at:" -ForegroundColor Cyan
Write-Host "• Web Application: http://localhost" -ForegroundColor White
Write-Host "• API GraphQL: http://localhost/graphql" -ForegroundColor White
Write-Host "• API Health: http://localhost/api/health" -ForegroundColor White
Write-Host ""
Write-Host "To monitor your deployment:" -ForegroundColor Yellow
Write-Host "• View logs: docker-compose -f docker-compose.prod.yml logs -f" -ForegroundColor Gray
Write-Host "• Check status: docker-compose -f docker-compose.prod.yml ps" -ForegroundColor Gray
Write-Host "• Stop services: docker-compose -f docker-compose.prod.yml down" -ForegroundColor Gray
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Configure SSL/HTTPS for production" -ForegroundColor White
Write-Host "2. Set up domain name and DNS" -ForegroundColor White
Write-Host "3. Configure notification services" -ForegroundColor White
Write-Host "4. Set up monitoring and backups" -ForegroundColor White
Write-Host ""
Write-Host "Happy launching!" -ForegroundColor Magenta