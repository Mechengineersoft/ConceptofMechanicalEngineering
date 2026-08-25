#!/usr/bin/env bash
set -euo pipefail

echo "========================================"
echo "  Mech Engineer Soft — Starting"
echo "========================================"

: "${PORT:=10000}"
export PORT
export NODE_ENV="${NODE_ENV:-production}"

# Ensure runtime directories exist (on Free Tier ephemeral FS they
# disappear between spins; even on Starter plan, first boot needs them).
mkdir -p server/uploads
mkdir -p server/client-dist

cd server

echo "  PORT:            ${PORT}"
echo "  NODE_ENV:        ${NODE_ENV}"
echo "  DATABASE_URL:    ${DATABASE_URL:+set (not shown)}"
echo "  AI_PROVIDER:     ${AI_PROVIDER:-demo}"
echo "  EMAIL_PROVIDER:  ${EMAIL_PROVIDER:-demo}"
echo "  STORAGE_PROVIDER:${STORAGE_PROVIDER:-demo}"
if [ "${NODE_ENV:-}" = "production" ]; then
  echo ""
  echo "  ⚠️  STORAGE: demo provider + Free Tier = uploads are EPHEMERAL."
  echo "     They will be lost on every deploy / restart. Upgrade to a"
  echo "     paid plan with a persistent disk, or wire STORAGE_PROVIDER=s3"
  echo "     or supabase for durable file storage."
fi
echo ""
echo "  Starting Express server (client SPA + API)..."
echo "========================================"

if [ -f dist/index.js ]; then
  exec node dist/index.js
else
  echo "⚠️  dist/index.js not found, falling back to tsx..."
  exec npx tsx src/index.ts
fi
