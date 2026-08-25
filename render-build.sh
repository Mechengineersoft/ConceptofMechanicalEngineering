#!/usr/bin/env bash
set -euo pipefail

echo "========================================"
echo "  Mech Engineer Soft — Render Build"
echo "========================================"
echo ""

echo "▶ [1/6] Runtime info"
echo "    Node version: $(node --version)"
echo "    NPM version:  $(npm --version)"
echo ""

echo "▶ [2/6] Installing server dependencies..."
cd server
npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
cd ..
echo "    ✅ Server deps installed."
echo ""

echo "▶ [3/6] Installing client dependencies..."
cd client
npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
cd ..
echo "    ✅ Client deps installed."
echo ""

echo "▶ [4/6] Building client (Vite production build)..."
cd client
npm run build
cd ..
echo "    ✅ Client → client/dist/"

echo "    Copying client/dist → server/client-dist/ for same-origin serving..."
rm -rf server/client-dist
cp -R client/dist server/client-dist
echo "    ✅ Copied client dist into server/client-dist/"
echo ""

echo "▶ [5/6] Building server (TypeScript)..."
cd server
npm run build
cd ..
echo "    ✅ Server → server/dist/"
echo ""

echo "▶ [6/6] Pushing database schema (drizzle-kit push)..."
if [ -n "${DATABASE_URL:-}" ]; then
  cd server
  npx drizzle-kit push || echo "    ⚠️  drizzle-kit push returned non-zero — review above (tables may already exist)."
  cd ..
  echo "    ✅ DB schema push attempted."
else
  echo "    ⚠️  DATABASE_URL not set — SKIPPING db:push."
  echo "       After first deploy, set DATABASE_URL and redeploy."
fi
echo ""

echo "========================================"
echo "  ✅ Render build complete!"
echo "========================================"
echo "  Uploads dir (persistent disk): server/uploads"
echo "  Client SPA served from:       server/client-dist"
echo "  Server entry:                 server/dist/index.js"
echo "========================================"
