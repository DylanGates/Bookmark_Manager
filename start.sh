#!/bin/bash

echo "🔖 Bookmark Manager - Quick Start"
echo "=================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "⚠️  Node.js version should be 20+. Current: $(node -v)"
fi

# Check Docker
if ! docker info > /dev/null 2>&1; then
    echo "⚠️  Docker is not running. Starting manual setup..."
    echo ""
    echo "Please start Docker and run:"
    echo "  docker-compose up -d"
    echo ""
else
    echo "✅ Docker is running"
    echo "📦 Starting PostgreSQL and Meilisearch..."
    docker-compose up -d
    sleep 3
fi

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env created"
    echo ""
    echo "⚠️  IMPORTANT: You must edit .env and add:"
    echo "   1. NEXTAUTH_SECRET (run: openssl rand -base64 32)"
    echo "   2. Google OAuth credentials"
    echo "   3. GitHub OAuth credentials"
    echo "   4. OpenAI API key (optional)"
    echo ""
    read -p "Press Enter after you've updated .env..."
else
    echo "✅ .env file exists"
fi

# Install dependencies
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed"
else
    echo "✅ Dependencies already installed"
fi

# Setup database
echo ""
echo "🗃️  Setting up database..."

if [ ! -d "src/server/db/migrations" ]; then
    echo "Generating migrations..."
    npm run db:generate
fi

echo "Running migrations..."
npm run db:migrate

echo ""
echo "✅ Setup complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 Start development server:"
echo "   npm run dev"
echo ""
echo "📖 Open in browser:"
echo "   http://localhost:3000"
echo ""
echo "🔧 Other useful commands:"
echo "   npm run db:studio  # View database"
echo "   docker-compose logs  # View service logs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
