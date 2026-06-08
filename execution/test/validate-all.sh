#!/bin/bash
# F01-A01 — validate-all.sh
# Tüm doğrulama adımlarını çalıştırır
set -euo pipefail

PROJECT_DIR="${1:-.}"
cd "${PROJECT_DIR}"

ERRORS=0

echo "🔍 Doğrulama başlıyor..."
echo ""

# 1. TypeScript type check
echo "1️⃣  TypeScript kontrol ediliyor..."
if npx tsc --noEmit; then
  echo "   ✅ TypeScript — 0 error"
else
  echo "   ❌ TypeScript — hatalar var!"
  ERRORS=$((ERRORS + 1))
fi
echo ""

# 2. Build
echo "2️⃣  Build kontrol ediliyor..."
if npm run build; then
  echo "   ✅ Build — başarılı"
else
  echo "   ❌ Build — hatalar var!"
  ERRORS=$((ERRORS + 1))
fi
echo ""

# 3. Sonuç
echo "================================="
if [ "$ERRORS" -eq 0 ]; then
  echo "🎉 Tüm doğrulamalar geçti! (0 error)"
  exit 0
else
  echo "💥 ${ERRORS} doğrulama başarısız!"
  exit 1
fi
