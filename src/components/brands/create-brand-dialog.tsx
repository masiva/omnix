"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createBrand } from "@/lib/actions/brand";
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

interface CreateBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateBrandDialog({
  open,
  onOpenChange,
}: CreateBrandDialogProps): React.ReactElement {
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0] ?? "#7c3aed");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // Dialog açıldığında state'i sıfırla
  useEffect(() => {
    if (open) {
      setError(null);
      setIsPending(false);
      setSelectedColor(PRESET_COLORS[0] ?? "#7c3aed");
    }
  }, [open]);

  async function handleSubmit(formData: FormData): Promise<void> {
    setIsPending(true);
    setError(null);

    try {
      const result = await createBrand(
        { success: false, error: null },
        formData
      );

      if (result.success) {
        onOpenChange(false);
        router.refresh();
      } else {
        setError(result.error ?? "Bir hata oluştu.");
      }
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Yeni Marka Oluştur</DialogTitle>
          <DialogDescription>
            Markanızın adını ve rengini belirleyin.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {error}
          </div>
        )}

        <form ref={formRef} action={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="brand-name">Marka Adı</Label>
            <Input
              id="brand-name"
              name="name"
              type="text"
              placeholder="ör. Acme Corp"
              required
              minLength={2}
              maxLength={100}
              autoFocus
              disabled={isPending}
            />
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label>Marka Rengi</Label>
            <input type="hidden" name="color" value={selectedColor} />
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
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
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              İptal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Oluşturuluyor…
                </>
              ) : (
                "Oluştur"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
