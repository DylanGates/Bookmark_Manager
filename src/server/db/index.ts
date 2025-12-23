import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

// Handle potential JSON string parsing
let connectionString = process.env.DATABASE_URL;
if (
  typeof connectionString === "string" &&
  connectionString.startsWith('"') &&
  connectionString.endsWith('"')
) {
  connectionString = connectionString.slice(1, -1);
}

// For Supabase connection pooling
const client = postgres(connectionString, {
  prepare: false,
  max: 1,
});

export const db = drizzle(client, { schema });
