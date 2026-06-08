"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { BrandListItem } from "@/types/brand";
import { quickCreateBrand } from "@/lib/actions/brand";
import { BrandGrid } from "@/components/brands/brand-grid";
import { CreateBrandDialog } from "@/components/brands/create-brand-dialog";
import { Button } from "@/components/ui/button";

interface BrandHubClientProps {
  brands: BrandListItem[];
  userName: string;
}

export function BrandHubClient({
  brands,
  userName,
}: BrandHubClientProps): React.ReactElement {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isQuickCreating, startTransition] = useTransition();
  const router = useRouter();

  function handleQuickCreate(): void {
    startTransition(async () => {
      const result = await quickCreateBrand();
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <>
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Hoş geldin, {userName} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {brands.length > 0
              ? `${brands.length} markanız aktif`
              : "Henüz marka eklenmemiş"}
          </p>
        </div>

        {brands.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickCreate}
              disabled={isQuickCreating}
              id="hub-quick-create"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Hızlı Ekle
            </Button>
            <Button
              size="sm"
              onClick={() => setDialogOpen(true)}
              id="hub-create-brand"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Yeni Marka
            </Button>
          </div>
        )}
      </div>

      {/* Brand grid */}
      <BrandGrid
        brands={brands}
        onQuickCreate={handleQuickCreate}
        isCreating={isQuickCreating}
      />

      {/* Create dialog */}
      <CreateBrandDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
