"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateBrand } from "@/lib/actions/brand";
import type { BrandListItem } from "@/types/brand";

interface BrandCardProps {
  brand: BrandListItem;
}

export function BrandCard({ brand }: BrandCardProps): React.ReactElement {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(brand.name);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleSave(): Promise<void> {
    if (!editName.trim() || editName.trim().length < 2) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      const formData = new FormData();
      formData.set("name", editName.trim());

      const result = await updateBrand(brand.id, { success: false, error: null }, formData);
      if (result.success) {
        setEditOpen(false);
        router.refresh();
      } else {
        setSaveError(result.error ?? "İsim güncellenemedi.");
      }
    } catch {
      setSaveError("Bir hata oluştu.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div
        className="group relative overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
        id={`brand-card-${brand.slug}`}
      >
        {/* Edit button — visible on hover */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setEditName(brand.name);
            setSaveError(null);
            setEditOpen(true);
          }}
          className="absolute right-3 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-primary/20 hover:text-primary group-hover:opacity-100"
          aria-label="Marka adını düzenle"
          id={`brand-edit-${brand.slug}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>

        {/* Card link — entire card clickable */}
        <Link
          href={`/dashboard/brands/${brand.id}`}
          className="block p-5"
        >
          {/* Top color accent */}
          <div
            className="absolute left-0 top-0 h-1 w-full transition-all duration-300 group-hover:h-1.5"
            style={{ backgroundColor: brand.color }}
          />

          {/* Brand avatar + name */}
          <div className="flex items-start gap-3">
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
              />
            ) : (
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105"
                style={{ backgroundColor: brand.color }}
              >
                {brand.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold">{brand.name}</h3>
              <p className="text-sm text-muted-foreground">{brand.slug}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="space-y-0.5">
              <p className="text-sm text-muted-foreground">Hesaplar</p>
              <p className="text-sm font-semibold">📱 {brand.socialAccountCount}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-sm text-muted-foreground">Gönderiler</p>
              <p className="text-sm font-semibold">📝 {brand.postCount}</p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-4 flex items-center justify-end text-sm font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Yönet
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </div>
        </Link>
      </div>

      {/* ── Edit Name Dialog ── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div
                className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                style={{ backgroundColor: brand.color }}
              >
                {brand.name.charAt(0).toUpperCase()}
              </div>
              Marka Adını Düzenle
            </DialogTitle>
            <DialogDescription>
              Marka adını değiştirin. Slug otomatik güncellenecektir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <Input
              id="edit-brand-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Marka adı"
              disabled={isSaving}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && editName.trim().length >= 2) {
                  void handleSave();
                }
              }}
            />
            {saveError && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {saveError}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditOpen(false)}
              disabled={isSaving}
            >
              İptal
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || editName.trim().length < 2}
              id="save-brand-name"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Kaydediliyor…
                </>
              ) : (
                "Kaydet"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ---- Skeleton Card (Loading) ----

export function BrandCardSkeleton(): React.ReactElement {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5">
      <div className="absolute left-0 top-0 h-1 w-full animate-pulse bg-muted" />
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
        <div className="space-y-1">
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}
