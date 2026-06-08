"use client";

import { useEffect, useState } from "react";
import { Loader2, Send, Clock, FileText } from "lucide-react";
import { createPost } from "@/lib/actions/post";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Platform } from "@/generated/prisma/client";

// ---- Platform config ----

const PLATFORM_META: Record<Platform, { label: string; color: string; charLimit: number }> = {
  INSTAGRAM: { label: "Instagram", color: "#E4405F", charLimit: 2200 },
  FACEBOOK: { label: "Facebook", color: "#1877F2", charLimit: 63206 },
  TWITTER: { label: "X (Twitter)", color: "#14171a", charLimit: 280 },
  LINKEDIN: { label: "LinkedIn", color: "#0A66C2", charLimit: 3000 },
  TIKTOK: { label: "TikTok", color: "#00f2ea", charLimit: 2200 },
  YOUTUBE: { label: "YouTube", color: "#FF0000", charLimit: 5000 },
  PINTEREST: { label: "Pinterest", color: "#E60023", charLimit: 500 },
};

// ---- Types ----

interface ConnectedAccount {
  id: string;
  platform: Platform;
  username: string;
}

interface PostComposerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string;
  connectedAccounts: ConnectedAccount[];
  onCreated: () => void;
  initialDate?: string;
}

export function PostComposer({
  open,
  onOpenChange,
  brandId,
  connectedAccounts,
  onCreated,
  initialDate,
}: PostComposerProps): React.ReactElement {
  const [content, setContent] = useState("");
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [scheduleDate, setScheduleDate] = useState(initialDate || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setScheduleDate(initialDate || "");
    }
  }, [open, initialDate]);

  function reset(): void {
    setContent("");
    setSelectedAccountIds([]);
    setScheduleDate("");
    setError(null);
    setIsSubmitting(false);
  }

  function handleClose(value: boolean): void {
    if (!value) reset();
    onOpenChange(value);
  }

  function toggleAccount(id: string): void {
    setSelectedAccountIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  // Karakter limiti: en kısa seçili platformun limiti
  const activeCharLimit = selectedAccountIds.length > 0
    ? Math.min(
        ...selectedAccountIds
          .map((id) => connectedAccounts.find((a) => a.id === id))
          .filter(Boolean)
          .map((a) => PLATFORM_META[a!.platform]?.charLimit ?? 5000)
      )
    : 2200;

  const charCount = content.length;
  const isOverLimit = charCount > activeCharLimit;

  async function handleSubmit(status: "DRAFT" | "SCHEDULED" | "PUBLISHED"): Promise<void> {
    if (!content.trim()) return;

    if (status === "SCHEDULED" && !scheduleDate) {
      setError("Zamanlama için tarih seçin.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createPost(
        brandId,
        content.trim(),
        selectedAccountIds,
        status,
        status === "SCHEDULED" ? scheduleDate : null
      );

      if (result.success) {
        handleClose(false);
        onCreated();
      } else {
        setError(result.error ?? "Hata oluştu.");
      }
    } catch {
      setError("Gönderi oluşturulamadı.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Yeni Gönderi</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Platform selection */}
          {connectedAccounts.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Hedef Platformlar</Label>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts.map((account) => {
                  const meta = PLATFORM_META[account.platform];
                  const isSelected = selectedAccountIds.includes(account.id);

                  return (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => toggleAccount(account.id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                        isSelected
                          ? "border-transparent text-white shadow-sm"
                          : "border-border bg-card text-foreground/70 hover:border-foreground/20"
                      }`}
                      style={isSelected ? { backgroundColor: meta.color } : {}}
                      id={`composer-platform-${account.platform.toLowerCase()}`}
                    >
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${isSelected ? "bg-white/70" : ""}`}
                        style={!isSelected ? { backgroundColor: meta.color } : {}}
                      />
                      {meta.label}
                      <span className="opacity-60">{account.username}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Content textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="post-content" className="text-xs text-muted-foreground">
                İçerik
              </Label>
              <span className={`text-xs ${isOverLimit ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                {charCount} / {activeCharLimit}
              </span>
            </div>
            <Textarea
              id="post-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Gönderinizi yazın..."
              rows={6}
              className="resize-none text-sm"
              disabled={isSubmitting}
            />
          </div>

          {/* Schedule date picker */}
          <div className="space-y-2">
            <Label htmlFor="schedule-date" className="text-xs text-muted-foreground">
              Zamanlama (opsiyonel)
            </Label>
            <Input
              id="schedule-date"
              type="datetime-local"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              disabled={isSubmitting}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSubmit("DRAFT")}
            disabled={isSubmitting || !content.trim()}
            id="composer-save-draft"
          >
            <FileText className="mr-1.5 h-3.5 w-3.5" />
            Taslak
          </Button>

          {scheduleDate && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSubmit("SCHEDULED")}
              disabled={isSubmitting || !content.trim() || isOverLimit}
              id="composer-schedule"
            >
              {isSubmitting ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Clock className="mr-1.5 h-3.5 w-3.5" />
              )}
              Zamanla
            </Button>
          )}

          <Button
            size="sm"
            onClick={() => handleSubmit("PUBLISHED")}
            disabled={isSubmitting || !content.trim() || isOverLimit || selectedAccountIds.length === 0}
            id="composer-publish"
          >
            {isSubmitting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="mr-1.5 h-3.5 w-3.5" />
            )}
            Yayınla
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
