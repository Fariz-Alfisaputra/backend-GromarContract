#!/bin/sh
set -e

echo "Running prisma migration..."
npx prisma migrate deploy || echo "Prisma migrate warning: skipped or continuing..."

echo "Starting backend server..."
exec node dist/index.js
