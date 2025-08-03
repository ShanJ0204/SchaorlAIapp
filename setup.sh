#!/bin/bash

# ScholarMatchAI Complete Setup Script
echo "🚀 Setting up ScholarMatchAI..."

# Check if Docker is running
echo "🐳 Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is available and running"

# Start Docker services
echo "🔧 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install web app dependencies
echo "🌐 Setting up web application..."
cd apps/web
npm install
cd ../..

# Setup database
echo "🗄️ Setting up database..."
npm run db:migrate:new

# Seed database with test data
echo "🌱 Seeding database..."
npm run db:seed

# Verify setup
echo "🧪 Verifying setup..."

# Check API
echo "Checking API..."
if curl -s -f "http://localhost:4000/graphql" -X POST -H "Content-Type: application/json" -d '{"query":"{ __schema { types { name } } }"}' > /dev/null; then
    echo "✅ API is responding"
else
    echo "⚠️ API not ready yet (this is normal on first run)"
fi

# Check ML Service
echo "Checking ML Service..."
if curl -s -f "http://localhost:8000/health" > /dev/null; then
    echo "✅ ML Service is responding"
else
    echo "⚠️ ML Service not ready yet (this is normal on first run)"
fi

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Start the development servers:"
echo "   npm run dev"
echo ""
echo "2. Access the applications:"
echo "   • API GraphQL Playground: http://localhost:4000/graphql"
echo "   • Web App: http://localhost:3000"
echo "   • ML Service Docs: http://localhost:8000/docs"
echo "   • Mobile App: Use Expo Go with QR code"
echo ""
echo "3. Test the complete flow:"
echo "   • Register a new student account"
echo "   • Complete your profile"
echo "   • Browse AI-matched scholarships"
echo "   • Apply to scholarships"
echo ""
echo "Happy coding! 🚀"