# Bookmark Manager

A modern, full-featured bookmark manager built with Next.js, featuring AI-powered summaries, full-text search, and automatic metadata extraction.

![Bookmark Manager Screenshot](images/screenshot.png)
<img width="1406" height="709" alt="Screenshot 2025-12-23 at 3 44 05 AM" src="https://github.com/user-attachments/assets/049ceede-c181-4cc4-9ac1-b45c6782c1b7" />

## Features

- 🔖 **Bookmark Management** - Save, organize, and archive your bookmarks
- 🏷️ **Smart Tagging** - Organize bookmarks with custom tags
- 🔍 **Full-Text Search** - Powered by Meilisearch for lightning-fast searches
- 🤖 **AI Summaries** - Automatic bookmark summaries using OpenAI
- 🕷️ **Auto Metadata** - Automatically extract title, description, and favicon using Puppeteer
- 🔐 **Authentication** - Secure authentication with NextAuth (Google & GitHub)
- 📱 **Responsive Design** - Beautiful UI for desktop, tablet, and mobile

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: NextAuth v5
- **API**: tRPC for type-safe APIs
- **Web Scraping**: Puppeteer
- **AI**: OpenAI GPT-4
- **Search**: Meilisearch
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Project Structure

## Project Structure

```
bookmark_manager/
├── src/
│   ├── app/                      # Next.js app router pages
│   │   ├── api/                  # API routes
│   │   │   ├── auth/            # NextAuth routes
│   │   │   └── trpc/            # tRPC endpoints
│   │   ├── auth/                # Authentication pages
│   │   ├── archived/            # Archived bookmarks page
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Home page
│   │   └── globals.css          # Global styles
│   ├── components/              # React components
│   │   ├── bookmark-card.tsx    # Bookmark card component
│   │   ├── bookmark-grid.tsx    # Bookmarks grid
│   │   ├── sidebar.tsx          # Navigation sidebar
│   │   ├── search-bar.tsx       # Search input
│   │   └── add-bookmark-*.tsx   # Add bookmark components
│   ├── lib/                     # Utility libraries
│   │   ├── trpc.tsx            # tRPC client setup
│   │   └── utils.ts            # Helper functions
│   └── server/                  # Server-side code
│       ├── auth.ts              # NextAuth configuration
│       ├── db/                  # Database
│       │   ├── schema.ts        # Drizzle schema
│       │   ├── index.ts         # Database connection
│       │   └── migrate.ts       # Migration runner
│       ├── services/            # Business logic services
│       │   ├── crawler.ts       # Puppeteer web scraping
│       │   ├── ai.ts            # OpenAI integration
│       │   └── search.ts        # Meilisearch integration
│       └── trpc/                # tRPC configuration
│           ├── trpc.ts          # tRPC setup
│           ├── root.ts          # Root router
│           └── routers/         # API routers
│               ├── bookmark.ts  # Bookmark endpoints
│               └── tag.ts       # Tag endpoints
├── drizzle.config.ts            # Drizzle configuration
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
└── .env.example                 # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL database
- Meilisearch instance (optional)
- OpenAI API key (optional, for AI features)

### Installation

1. **Clone the repository**

   ```bash
   cd bookmark_manager
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and fill in your credentials:

   - `DATABASE_URL`: PostgreSQL connection string
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: From Google Cloud Console
   - `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`: From GitHub OAuth Apps
   - `OPENAI_API_KEY`: From OpenAI (optional)
   - `MEILISEARCH_HOST` & `MEILISEARCH_MASTER_KEY`: Meilisearch credentials (optional)

4. **Set up the database**

   ```bash
   # Generate migrations
   npm run db:generate

   # Run migrations
   npm run db:migrate
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

- **users**: User accounts (NextAuth)
- **accounts**: OAuth accounts (NextAuth)
- **sessions**: User sessions (NextAuth)
- **bookmarks**: Saved bookmarks with metadata, AI summaries, and full content
- **tags**: User-created tags
- **bookmark_tags**: Many-to-many relationship between bookmarks and tags

## API Routes

### tRPC Routers

**Bookmark Router** (`/api/trpc/bookmark.*`)

- `getAll`: Get all bookmarks with filtering
- `getById`: Get a single bookmark
- `create`: Create a new bookmark (auto-crawls metadata)
- `update`: Update bookmark details
- `delete`: Delete a bookmark

**Tag Router** (`/api/trpc/tag.*`)

- `getAll`: Get all tags with bookmark counts
- `create`: Create a new tag
- `delete`: Delete a tag

## Services

### Crawler Service

Uses Puppeteer to extract:

- Page title (from meta tags or `<title>`)
- Description (from meta tags)
- Favicon
- Full page content for search indexing

### AI Service

OpenAI integration for:

- Generating bookmark summaries
- Suggesting relevant tags

### Search Service

Meilisearch integration for:

- Full-text search across bookmarks
- Searching through page content
- Fuzzy matching and typo tolerance

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Drizzle migrations
npm run db:migrate   # Run migrations
npm run db:studio    # Open Drizzle Studio
npm run db:push      # Push schema changes
```

## Deployment

### Environment Setup

1. Set up a PostgreSQL database (Neon, Supabase, or your own)
2. Deploy Meilisearch (optional, via Meilisearch Cloud or Docker)
3. Set all environment variables in your hosting platform

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Database Migrations

Run migrations after deployment:

```bash
npm run db:migrate
```

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

MIT License - feel free to use this project for your own purposes.
