import { sql } from "drizzle-orm";
import { db } from "@/server/db";

async function addIsPinnedColumn() {
  try {
    // Check if column exists first
    const result = await db.execute(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'bookmarks'
      AND column_name = 'is_pinned'
      AND table_schema = 'public'
    `);

    if (result.rows.length === 0) {
      // Add the column if it doesn't exist
      await db.execute(sql`
        ALTER TABLE "bookmarks" ADD COLUMN "is_pinned" boolean DEFAULT false NOT NULL
      `);
      console.log("✅ Added is_pinned column to bookmarks table");
    } else {
      console.log("ℹ️ is_pinned column already exists");
    }
  } catch (error) {
    console.error("❌ Error adding is_pinned column:", error);
  }
}

// Run the migration
addIsPinnedColumn()
  .then(() => {
    console.log("Migration completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });
