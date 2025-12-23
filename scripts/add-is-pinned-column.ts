import { sql } from "drizzle-orm";
import { db } from "@/server/db";
import { config } from "dotenv";

// Load environment variables
config({ path: ".env" });

async function addIsPinnedColumn() {
  try {
    // Try to add the column - if it fails, it probably already exists
    await db.execute(sql`
      ALTER TABLE "bookmarks" ADD COLUMN IF NOT EXISTS "is_pinned" boolean DEFAULT false NOT NULL
    `);
    console.log(
      "✅ Added is_pinned column to bookmarks table (or it already existed)"
    );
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
