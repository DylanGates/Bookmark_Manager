#!/bin/bash

# Script to run Supabase migrations
# This will execute all SQL files in the migrations directory

echo "🚀 Running Supabase migrations..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Error: DATABASE_URL environment variable is not set"
  echo "Please set it in your .env file or export it:"
  echo "export DATABASE_URL='your_supabase_connection_string'"
  exit 1
fi

# Load .env file if it exists
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

# Run each migration file
for file in supabase/migrations/*.sql; do
  if [ -f "$file" ]; then
    echo "📝 Running migration: $(basename $file)"
    psql "$DATABASE_URL" -f "$file"
    
    if [ $? -eq 0 ]; then
      echo "✅ Migration $(basename $file) completed successfully"
    else
      echo "❌ Error running migration $(basename $file)"
      exit 1
    fi
  fi
done

echo "🎉 All migrations completed successfully!"
