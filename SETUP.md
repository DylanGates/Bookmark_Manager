# Bookmark Manager - Setup Guide

## Quick Start (5 minutes)

### Option 1: Automated Setup (Recommended)

```bash
# Make setup script executable
chmod +x setup.sh

# Run setup
./setup.sh
```

This will:

1. Start PostgreSQL and Meilisearch in Docker
2. Create .env file
3. Install dependencies
4. Set up the database

### Option 2: Manual Setup

1. **Start services**

   ```bash
   docker-compose up -d
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:

   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - OAuth credentials (see below)
   - API keys

4. **Setup database**

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. **Start dev server**
   ```bash
   npm run dev
   ```

## OAuth Setup

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Secret to `.env`

### GitHub OAuth

1. Go to [GitHub Settings > Developer settings > OAuth Apps](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and generate Client Secret
5. Add to `.env`

## Optional Services

### OpenAI (for AI summaries)

1. Get API key from [OpenAI Platform](https://platform.openai.com/)
2. Add `OPENAI_API_KEY` to `.env`

### Meilisearch (for search)

Already running via Docker. Access dashboard at http://localhost:7700

## Troubleshooting

### Port already in use

```bash
# Stop services
docker-compose down

# Check what's using the ports
lsof -i :5432
lsof -i :7700

# Kill processes or change ports in docker-compose.yml
```

### Database connection failed

```bash
# Check if PostgreSQL is running
docker ps

# View logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Migration errors

```bash
# Reset database (⚠️ deletes all data)
docker-compose down -v
docker-compose up -d
npm run db:migrate
```

## Development Workflow

```bash
# Start dev server
npm run dev

# View database
npm run db:studio

# Generate new migration
npm run db:generate

# Run migrations
npm run db:migrate
```

## Project Structure

See main [README.md](README.md) for full documentation.
