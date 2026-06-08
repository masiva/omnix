#!/bin/bash
# F01-A01 — install-deps.sh
# Ek bağımlılıkları kurar
set -euo pipefail

PROJECT_DIR="${1:-.}"
cd "${PROJECT_DIR}"

echo "📦 Ek paketler kuruluyor..."

npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  prisma \
  @prisma/client \
  zod \
  react-hook-form \
  @hookform/resolvers \
  recharts \
  date-fns \
  lucide-react

echo "✅ Tüm ek paketler kuruldu."
