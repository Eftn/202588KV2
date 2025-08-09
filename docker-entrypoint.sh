#!/bin/sh
set -e

echo "Starting ClaimIQ Backend..."

# Run database migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Seed database if needed
if [ "$SEED_DATABASE" = "true" ]; then
    echo "Seeding database..."
    npx prisma db seed
fi

# Start the application
echo "Starting Node.js application..."
exec node dist/index.js