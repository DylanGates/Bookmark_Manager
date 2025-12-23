# ✅ Supabase Integration Complete

## What's Been Updated

Your Bookmark Manager now uses **Supabase** for both database and authentication instead of NextAuth.

## Created Files

### 1. Supabase Client Utilities

- **`src/utils/supabase/server.ts`** - Server-side Supabase client (for Server Components)
- **`src/utils/supabase/client.ts`** - Browser-side Supabase client (for Client Components)
- **`src/utils/supabase/middleware.ts`** - Middleware helper for session refresh

### 2. Authentication

- **`src/app/auth/actions.ts`** - Server actions for OAuth sign-in (Google & GitHub)
- **`src/app/auth/callback/route.ts`** - OAuth callback handler
- **`middleware.ts`** - Root middleware for session management

### 3. Updated Files

- **`package.json`** - Added `@supabase/ssr` package, removed NextAuth
- **`.env.example`** - Updated with Supabase environment variables
- **`src/server/db/index.ts`** - Updated for Supabase connection pooling
- **`src/server/trpc/trpc.ts`** - Uses Supabase auth instead of NextAuth
- **`src/app/page.tsx`** - Uses Supabase user
- **`src/app/archived/page.tsx`** - Uses Supabase user
- **`src/app/auth/signin/page.tsx`** - Uses Supabase OAuth

## Required Environment Variables

Update your `.env` file with:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL="your-project-url.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY="your-anon-key"

# Database (Supabase Pooler Connection String)
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# OpenAI (optional)
OPENAI_API_KEY=""

# Meilisearch (optional)
MEILISEARCH_HOST="http://127.0.0.1:7700"
MEILISEARCH_MASTER_KEY=""
```

## Supabase Setup Steps

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for database to initialize

### 2. Get Your Credentials

From your Supabase project dashboard:

- **Project URL**: Settings → API → Project URL
- **Anon Key**: Settings → API → Project API keys → `anon` `public`
- **Database URL**: Settings → Database → Connection string → Connection pooling

### 3. Enable OAuth Providers

#### Google OAuth

1. In Supabase: Authentication → Providers → Google
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Client ID
   - Client Secret
4. Add Authorized redirect URI: `https://[your-project-ref].supabase.co/auth/v1/callback`

#### GitHub OAuth

1. In Supabase: Authentication → Providers → GitHub
2. Enable GitHub provider
3. Add your GitHub OAuth credentials:
   - Client ID
   - Client Secret
4. Add Authorization callback URL: `https://[your-project-ref].supabase.co/auth/v1/callback`

### 4. Run Database Migrations

```bash
# Generate migrations
npm run db:generate

# Apply migrations to Supabase
npm run db:migrate
```

## How It Works

### Authentication Flow

1. **User clicks "Continue with Google/GitHub"**
   → Calls server action in `src/app/auth/actions.ts`

2. **Server action initiates OAuth**
   → Redirects to Google/GitHub for authorization

3. **User authorizes**
   → Redirected to `/auth/callback` with auth code

4. **Callback handler exchanges code for session**
   → Sets Supabase auth cookies
   → Redirects to home page

5. **Middleware maintains session**
   → Runs on every request
   → Refreshes expired sessions automatically

### Data Access

**Server Components:**

```typescript
import { createClient } from "@/utils/supabase/server";

const supabase = await createClient();
const {
  data: { user },
} = await supabase.auth.getUser();
```

**Client Components:**

```typescript
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();
const {
  data: { user },
} = await supabase.auth.getUser();
```

**tRPC Context:**

```typescript
// Automatically has ctx.user from Supabase
export const myProcedure = protectedProcedure.query(async ({ ctx }) => {
  const userId = ctx.user.id; // ✅ Supabase user ID
});
```

## Database Schema

Your existing Drizzle schema works with Supabase! The `users` table in `src/server/db/schema.ts` will be synced with Supabase's `auth.users` table.

Supabase Auth automatically manages:

- User creation
- Email verification
- OAuth provider links
- Sessions
- Password resets (if using email/password)

Your app's `bookmarks`, `tags`, and `bookmark_tags` tables reference the user ID from Supabase Auth.

## Key Differences from NextAuth

| Feature      | NextAuth             | Supabase                         |
| ------------ | -------------------- | -------------------------------- |
| **User ID**  | `session.user.id`    | `user.id`                        |
| **Email**    | `session.user.email` | `user.email`                     |
| **Name**     | `session.user.name`  | `user.user_metadata.full_name`   |
| **Avatar**   | `session.user.image` | `user.user_metadata.avatar_url`  |
| **OAuth**    | Configured in code   | Configured in Supabase dashboard |
| **Database** | Needs adapter        | Built-in with `auth.users`       |
| **Sessions** | Stored in DB         | JWT in httpOnly cookies          |

## Testing Locally

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start Meilisearch (optional):**

   ```bash
   docker-compose up -d meilisearch
   ```

3. **Run migrations:**

   ```bash
   npm run db:migrate
   ```

4. **Start dev server:**

   ```bash
   npm run dev
   ```

5. **Test auth flow:**
   - Go to http://localhost:3000
   - Click "Continue with Google" or "Continue with GitHub"
   - Authorize the app
   - Should redirect back and be logged in

## Troubleshooting

### "Invalid redirect URL" error

- Make sure you've added `http://localhost:3000/auth/callback` to allowed redirect URLs in Supabase dashboard
- Check that your `NEXT_PUBLIC_SUPABASE_URL` is correct

### OAuth callback fails

- Verify OAuth credentials in Supabase dashboard match your Google/GitHub app
- Check that callback URLs are configured correctly in both Supabase and OAuth provider

### Database connection fails

- Make sure you're using the **connection pooling** URL (port 6543), not direct connection (port 5432)
- Verify `DATABASE_URL` has `?pgbouncer=true` at the end

### User not found in tRPC

- Check that middleware is running (should be in root `middleware.ts`)
- Verify user is actually logged in by checking Supabase auth state

## Next Steps

1. ✅ Remove old NextAuth files (optional):

   - `src/server/auth.ts`
   - `src/app/api/auth/[...nextauth]/route.ts`
   - `src/types/next-auth.d.ts`

2. ✅ Update Docker Compose:

   - Remove PostgreSQL container (using Supabase hosted DB)
   - Keep Meilisearch if needed

3. ✅ Add user profile features:

   - Sign out button
   - Profile settings
   - Account management

4. ✅ Enhance security:
   - Add Row Level Security (RLS) policies in Supabase
   - Implement email verification
   - Add rate limiting

## Benefits of Supabase

- 🚀 **Faster setup** - No need for local PostgreSQL
- 🔐 **Built-in auth** - OAuth, email, magic links out of the box
- 🗄️ **Hosted database** - Managed PostgreSQL with auto-backups
- 🔒 **Row Level Security** - Database-level authorization
- 📊 **Real-time subscriptions** - Can add live updates later
- 📈 **Analytics dashboard** - Usage metrics and logs

---

Your app is now fully configured for Supabase! 🎉
