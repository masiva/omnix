#!/bin/bash
# F01-A01 — init-project.sh
# Next.js 15 projesini oluşturur (App Router, TypeScript, Tailwind, ESLint, src/, @/*)
set -euo pipefail

PROJECT_DIR="${1:-.}"

# Self-annealing: npm büyük harfli proje adlarını reddeder.
# Çözüm: Geçici lowercase isimle oluştur, sonra hedef dizine taşı.
BASENAME=$(basename "${PROJECT_DIR}")
PARENT=$(dirname "${PROJECT_DIR}")
LOWER_NAME=$(echo "${BASENAME}" | tr '[:upper:]' '[:lower:]')

echo "🚀 Next.js projesi oluşturuluyor: ${PROJECT_DIR}"

if [ "${BASENAME}" != "${LOWER_NAME}" ]; then
  echo "⚠️  Proje adı büyük harf içeriyor. Geçici lowercase isimle oluşturulacak..."
  TEMP_DIR="${PARENT}/${LOWER_NAME}-temp-init"
  
  npx -y create-next-app@latest "${TEMP_DIR}" \
    --typescript \
    --tailwind \
    --eslint \
    --app \
    --src-dir \
    --import-alias "@/*" \
    --use-npm \
    --turbopack
  
  # Dosyaları hedef dizine kopyala ve temp sil
  mkdir -p "${PROJECT_DIR}"
  cp -a "${TEMP_DIR}/." "${PROJECT_DIR}/"
  rm -rf "${TEMP_DIR}"
  
  # package.json'da adı düzelt
  cd "${PROJECT_DIR}"
  npm pkg set name="${LOWER_NAME}"
else
  npx -y create-next-app@latest "${PROJECT_DIR}" \
    --typescript \
    --tailwind \
    --eslint \
    --app \
    --src-dir \
    --import-alias "@/*" \
    --use-npm \
    --turbopack
fi

echo "✅ Next.js projesi başarıyla oluşturuldu."
