"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { updateBrand, deleteBrand } from "@/lib/actions/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PRESET_COLORS = [
  "#7c3aed", "#06b6d4", "#10b981", "#f59e0b",
  "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6",
  "#6366f1", "#f97316", "#84cc16", "#0ea5e9",
];

interface BrandSettingsFormProps {
  brandId: string;
  brandName: string;
  brandColor: string;
  brandSlug: string;
}

export function BrandSettingsForm({
  brandId,
  brandName,
  brandColor,
  brandSlug,
}: BrandSettingsFormProps): React.ReactElement {
  const router = useRouter();

  // Edit state
  const [name, setName] = useState(brandName);
  const [selectedColor, setSelectedColor] = useState(brandColor);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Delete state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const hasChanges = name !== brandName || selectedColor !== brandColor;

  async function handleSave(): Promise<void> {
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const formData = new FormData();
      formData.set("name", name);
      formData.set("color", selectedColor);

      const result = await updateBrand(
        brandId,
        { success: false, error: null },
        formData
      );

      if (result.success) {
        setSaveMessage({ type: "success", text: "Marka güncellendi." });
        router.refresh();
        // 2 saniye sonra mesajı kaldır
        setTimeout(() => setSaveMessage(null), 2000);
      } else {
        setSaveMessage({ type: "error", text: result.error ?? "Güncelleme başarısız." });
      }
    } catch {
      setSaveMessage({ type: "error", text: "Bağlantı hatası." });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(): Promise<void> {
    setIsDeleting(true);
    try {
      const result = await deleteBrand(brandId);
      if (result.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSaveMessage({ type: "error", text: result.error ?? "Silme başarısız." });
        setDeleteOpen(false);
      }
    } catch {
      setSaveMessage({ type: "error", text: "Bağlantı hatası." });
      setDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* General Info */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Genel Bilgiler</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Marka adını ve rengini düzenleyin.
        </p>

        {saveMessage && (
          <div
            className={`mt-4 rounded-lg px-4 py-3 text-sm ${
              saveMessage.type === "success"
                ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : "border border-destructive/30 bg-destructive/10 text-destructive"
            }`}
          >
            {saveMessage.text}
          </div>
        )}

        <div className="mt-6 space-y-5">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="settings-brand-name">Marka Adı</Label>
            <Input
              id="settings-brand-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Marka adı"
              disabled={isSaving}
              maxLength={100}
            />
          </div>

          {/* Slug (read-only) */}
          <div className="space-y-2">
            <Label>Slug</Label>
            <Input
              value={brandSlug}
              disabled
              className="opacity-60"
            />
            <p className="text-xs text-muted-foreground">
              Slug otomatik oluşturulur ve değiştirilemez.
            </p>
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label>Marka Rengi</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  disabled={isSaving}
                  className={`h-8 w-8 rounded-lg border-2 transition-all duration-200 hover:scale-110 ${
                    selectedColor === color
                      ? "border-foreground shadow-md"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Renk ${color}`}
                />
              ))}
            </div>
            {/* Preview */}
            <div className="mt-3 flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                style={{ backgroundColor: selectedColor }}
              >
                {name.charAt(0).toUpperCase() || "?"}
              </div>
              <span className="text-sm text-muted-foreground">Önizleme</span>
            </div>
          </div>

          {/* Save */}
          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSaving || !hasChanges || name.length < 2}
              id="settings-save"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Kaydediliyor…
                </>
              ) : (
                "Kaydet"
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-xl border border-destructive/30 bg-card p-6">
        <h2 className="text-lg font-semibold text-destructive">Tehlikeli Bölge</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Bu işlemler geri alınamaz.
        </p>

        <div className="mt-6 flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/5 p-4">
          <div>
            <p className="text-sm font-medium">Markayı Sil</p>
            <p className="text-xs text-muted-foreground">
              Marka ve tüm verileri kalıcı olarak silinir.
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            id="settings-delete-brand"
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            Sil
          </Button>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">Markayı Sil</DialogTitle>
            <DialogDescription>
              Bu işlem geri alınamaz. <strong>{brandName}</strong> markası ve tüm
              verileri silinecektir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Label htmlFor="delete-confirm">
              Onaylamak için <strong>{brandName}</strong> yazın:
            </Label>
            <Input
              id="delete-confirm"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder={brandName}
              disabled={isDeleting}
            />
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteConfirm("");
              }}
              disabled={isDeleting}
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || deleteConfirm !== brandName}
              id="settings-confirm-delete"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Siliniyor…
                </>
              ) : (
                "Kalıcı Olarak Sil"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
