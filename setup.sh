#!/bin/bash

echo "🚀 Setting up Bookmark Manager..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "❌ Docker is not running. Please start Docker and try again."
  exit 1
fi

# Start Docker services
echo "📦 Starting PostgreSQL and Meilisearch..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Check if .env exists
if [ ! -f .env ]; then
  echo "📝 Creating .env file..."
  cp .env.example .env
  echo "⚠️  Please edit .env and add your OAuth credentials and API keys"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate and run migrations
echo "🗃️  Setting up database..."
npm run db:generate
npm run db:migrate

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your credentials:"
echo "   - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)"
echo "   - Google OAuth credentials"
echo "   - GitHub OAuth credentials"
echo "   - OpenAI API key (optional)"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Open http://localhost:3000"
echo ""
echo "Services running:"
echo "- PostgreSQL: localhost:5432"
echo "- Meilisearch: http://localhost:7700"
