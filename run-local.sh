#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Install Docker Desktop first."
  exit 1
fi

cp -n .env.local.example .env 2>/dev/null || true

echo "[1/5] Starting PostgreSQL + Redis..."
docker compose -f infra/docker-compose.yml up -d

echo "[2/5] Installing API dependencies..."
(cd apps/api && npm install)

echo "[3/5] Installing web dependencies..."
(cd apps/web && npm install)

echo "[4/5] Preparing Prisma..."
(cd apps/api && npx prisma generate && npx prisma migrate deploy && npm run prisma:seed)

echo "[5/5] Starting WAW..."
trap 'kill 0' EXIT
(cd apps/api && PORT=4000 npm run start:dev) &
(cd apps/web && NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1 npm run dev -- --port 3000) &
wait
