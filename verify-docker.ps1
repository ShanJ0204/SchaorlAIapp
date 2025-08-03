# Docker Verification Script
Write-Host "🐳 Checking Docker Installation..." -ForegroundColor Cyan

try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker installed: $dockerVersion" -ForegroundColor Green
    
    $composeVersion = docker-compose --version
    Write-Host "✅ Docker Compose installed: $composeVersion" -ForegroundColor Green
    
    Write-Host "🧪 Testing Docker with hello-world..." -ForegroundColor Yellow
    docker run hello-world
    
    Write-Host "🎉 Docker is working perfectly!" -ForegroundColor Green
    Write-Host "Ready to run ScholarMatchAI! 🚀" -ForegroundColor Magenta
    
} catch {
    Write-Host "❌ Docker not found. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Download from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
}