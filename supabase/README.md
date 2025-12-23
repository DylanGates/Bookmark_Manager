# Supabase Database Setup Guide

## Tables Created

This migration creates the following tables for the Bookmark Manager:

### 1. **bookmarks**

Main table for storing bookmarks with all metadata.

**Columns:**

- `id` - UUID primary key
- `user_id` - UUID foreign key to `auth.users`
- `title` - Text (required)
- `url` - Text (required)
- `description` - Text (optional)
- `favicon` - Text URL
- `full_content` - Text for search indexing
- `ai_summary` - AI-generated summary
- `view_count` - Integer counter
- `is_archived` - Boolean flag
- `last_visited` - Timestamp
- `created_at` - Timestamp
- `updated_at` - Timestamp (auto-updated)

### 2. **tags**

User-created tags for organizing bookmarks.

**Columns:**

- `id` - UUID primary key
- `user_id` - UUID foreign key to `auth.users`
- `name` - Text (required)
- `created_at` - Timestamp

**Constraints:**

- Unique constraint on `(user_id, name)` - users can't have duplicate tag names

### 3. **bookmark_tags**

Junction table for many-to-many relationship between bookmarks and tags.

**Columns:**

- `bookmark_id` - UUID foreign key to `bookmarks`
- `tag_id` - UUID foreign key to `tags`

**Constraints:**

- Composite primary key on `(bookmark_id, tag_id)`

## Security (Row Level Security)

All tables have RLS enabled with policies that ensure:

- Users can only access their own data
- All CRUD operations are restricted to the authenticated user
- Bookmark tags inherit security from parent bookmarks

## Running Migrations

### Option 1: Using the Script (Recommended)

```bash
# Make the script executable
chmod +x run-migrations.sh

# Run migrations
./run-migrations.sh
```

### Option 2: Via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/001_create_tables.sql`
4. Paste and click **Run**

### Option 3: Using psql directly

```bash
psql "$DATABASE_URL" -f supabase/migrations/001_create_tables.sql
```

## Verifying Tables

After running migrations, verify in Supabase Dashboard:

1. Go to **Table Editor**
2. You should see three tables:

   - `bookmarks`
   - `tags`
   - `bookmark_tags`

3. Check **Authentication** > **Policies** to verify RLS policies are active

## Example Data

```sql
-- After signing up a user, you can test with:
INSERT INTO bookmarks (user_id, title, url, description)
VALUES (
  auth.uid(),
  'GitHub',
  'https://github.com',
  'Where the world builds software'
);
```

## Indexes

The migration creates indexes for optimal query performance:

- `bookmark_user_id_idx` - Fast user bookmark lookups
- `bookmark_url_idx` - URL searches
- `bookmark_created_at_idx` - Sorting by date
- `tag_user_id_name_idx` - Fast tag lookups
- `bookmark_tag_bookmark_id_idx` - Fast bookmark-tag joins
- `bookmark_tag_tag_id_idx` - Fast tag-bookmark joins

## Auto-Update Trigger

The `updated_at` column in bookmarks is automatically updated whenever a row is modified, thanks to the `update_updated_at_column()` function and trigger.
