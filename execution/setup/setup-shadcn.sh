#!/bin/bash
# F01-A01 — setup-shadcn.sh
# Shadcn/UI kurulumu ve komponentleri ekler
set -euo pipefail

PROJECT_DIR="${1:-.}"
cd "${PROJECT_DIR}"

echo "🎨 Shadcn/UI kuruluyor..."

# Shadcn/UI init (base-nova style, defaults)
npx -y shadcn@latest init -y -d

echo "📦 Shadcn/UI komponentleri ekleniyor..."

# Self-annealing: toast deprecate edildi, yerine sonner kullan.
# Self-annealing: form artık registry'de yok. Manuel oluşturulmalı.
npx -y shadcn@latest add -y -o \
  button input card avatar badge tabs skeleton \
  dialog dropdown-menu separator sonner label \
  select textarea popover command sheet tooltip sidebar

echo "✅ Shadcn/UI kurulumu tamamlandı."
echo "⚠️  form.tsx bileşeni artık shadcn registry'sinde yok. Manuel oluşturulmalı."
