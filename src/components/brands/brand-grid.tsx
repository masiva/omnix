"use client";

import { Plus, Sparkles } from "lucide-react";
import type { BrandListItem } from "@/types/brand";
import { BrandCard, BrandCardSkeleton } from "./brand-card";

interface BrandGridProps {
  brands: BrandListItem[];
  onQuickCreate: () => void;
  isCreating: boolean;
}

export function BrandGrid({
  brands,
  onQuickCreate,
  isCreating,
}: BrandGridProps): React.ReactElement {
  // Empty state
  if (brands.length === 0 && !isCreating) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border px-6 py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">İlk Markanızı Oluşturun</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Sosyal medya hesaplarınızı yönetmeye başlamak için bir marka ekleyin.
        </p>
        <button
          type="button"
          onClick={onQuickCreate}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
          id="empty-create-brand"
        >
          <Plus className="h-4 w-4" />
          Marka Oluştur
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {brands.map((brand) => (
        <BrandCard key={brand.id} brand={brand} />
      ))}

      {/* Creating skeleton */}
      {isCreating && <BrandCardSkeleton />}

      {/* Add brand card */}
      <button
        id="brand-card-add-new"
        onClick={onQuickCreate}
        disabled={isCreating}
        type="button"
        className="group flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border p-8 transition-all duration-300 hover:border-primary/40 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 transition-colors group-hover:border-primary/60">
          <Plus className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
        </div>
        <span className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
          Yeni Marka Ekle
        </span>
      </button>
    </div>
  );
}
