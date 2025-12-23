-- Add is_pinned column to bookmarks table
ALTER TABLE "bookmarks" ADD COLUMN "is_pinned" boolean DEFAULT false NOT NULL;
