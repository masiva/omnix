"use client";

import { useState } from "react";
import { Loader2, Trash2, Pencil, Calendar, Clock } from "lucide-react";
import { deletePost } from "@/lib/actions/post";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PostStatus, Platform } from "@/generated/prisma/client";

// ---- Platform meta ----

const PLATFORM_META: Record<Platform, { label: string; color: string }> = {
  INSTAGRAM: { label: "IG", color: "#E4405F" },
  FACEBOOK: { label: "FB", color: "#1877F2" },
  TWITTER: { label: "X", color: "#14171a" },
  LINKEDIN: { label: "LI", color: "#0A66C2" },
  TIKTOK: { label: "TT", color: "#00f2ea" },
  YOUTUBE: { label: "YT", color: "#FF0000" },
  PINTEREST: { label: "PI", color: "#E60023" },
};

const STATUS_META: Record<PostStatus, { label: string; className: string }> = {
  DRAFT: { label: "Taslak", className: "bg-muted text-muted-foreground" },
  SCHEDULED: { label: "Zamanlanmış", className: "bg-blue-500/15 text-blue-400" },
  PUBLISHING: { label: "Yayınlanıyor", className: "bg-amber-500/15 text-amber-400" },
  PUBLISHED: { label: "Yayınlandı", className: "bg-emerald-500/15 text-emerald-400" },
  FAILED: { label: "Başarısız", className: "bg-red-500/15 text-red-400" },
};

// ---- Component ----

interface PostCardProps {
  id: string;
  content: string | null;
  status: PostStatus;
  platform: Platform | null;
  socialAccountUsername: string | null;
  scheduledAt: Date | null;
  createdAt: Date;
  onDeleted: () => void;
  onEdit: () => void;
}

export function PostCard({
  id,
  content,
  status,
  platform,
  socialAccountUsername,
  scheduledAt,
  createdAt,
  onDeleted,
  onEdit,
}: PostCardProps): React.ReactElement {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const statusMeta = STATUS_META[status];
  const platformMeta = platform ? PLATFORM_META[platform] : null;

  const preview = content
    ? content.length > 120
      ? content.slice(0, 120) + "…"
      : content
    : "(İçerik yok)";

  function formatDate(d: Date): string {
    return new Date(d).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function handleDelete(): Promise<void> {
    setIsDeleting(true);
    try {
      const result = await deletePost(id);
      if (result.success) {
        setDeleteOpen(false);
        onDeleted();
      }
    } catch {
      // silently handle
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div
        className="group rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:shadow-md"
        id={`post-card-${id}`}
      >
        {/* Top: platform badge + status badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {platformMeta && (
              <span
                className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: platformMeta.color }}
              >
                {platformMeta.label}
              </span>
            )}
            {socialAccountUsername && (
              <span className="text-xs text-muted-foreground">{socialAccountUsername}</span>
            )}
          </div>
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.className}`}>
            {statusMeta.label}
          </span>
        </div>

        {/* Content preview */}
        <p className="mt-3 text-sm leading-relaxed text-foreground/90">{preview}</p>

        {/* Bottom: date + actions */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {status === "SCHEDULED" && scheduledAt ? (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(scheduledAt)}
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(createdAt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 px-2" id={`edit-post-${id}`}>
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="h-7 px-2 text-muted-foreground hover:text-destructive"
              id={`delete-post-${id}`}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">Gönderiyi Sil</DialogTitle>
            <DialogDescription>
              Bu gönderiyi silmek istediğinize emin misiniz?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)} disabled={isDeleting}>
              İptal
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting} id="confirm-delete-post">
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Siliniyor…
                </>
              ) : (
                "Sil"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
