"use client";

import { PlatformIcon } from "@/components/shared/platform-icons";
import type { PostItem } from "@/lib/actions/post";

interface PostCardProps {
  post: PostItem;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  PUBLISHED: { bg: "bg-emerald-500/15", text: "text-emerald-500", label: "Yayında" },
  SCHEDULED: { bg: "bg-blue-500/15", text: "text-blue-500", label: "Zamanlandı" },
  DRAFT: { bg: "bg-zinc-500/15", text: "text-zinc-400", label: "Taslak" },
  PUBLISHING: { bg: "bg-amber-500/15", text: "text-amber-500", label: "Yayınlanıyor" },
  FAILED: { bg: "bg-red-500/15", text: "text-red-500", label: "Başarısız" },
};

function getPostTime(post: PostItem): string {
  const d = post.scheduledAt ?? post.publishedAt ?? post.createdAt;
  if (!d) return "";
  const date = new Date(d);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function PostCard({ post }: PostCardProps): React.ReactElement {
  const status = STATUS_CONFIG[post.status] ?? STATUS_CONFIG.DRAFT!;
  const platform = post.platform ?? post.socialAccount?.platform;
  const caption = post.content
    ? post.content.length > 28
      ? post.content.slice(0, 28) + "…"
      : post.content
    : "İçerik yok";

  return (
    <div
      className={`group/card mb-0.5 flex items-start gap-1 rounded-md border border-border/40 px-1.5 py-1 text-left transition-all hover:shadow-sm ${status.bg}`}
      id={`post-card-${post.id}`}
    >
      {/* Platform icon */}
      {platform && (
        <div className="mt-0.5 shrink-0">
          <PlatformIcon platform={platform} size={14} />
        </div>
      )}

      <div className="min-w-0 flex-1">
        {/* Time + status */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-semibold text-foreground">
            {getPostTime(post)}
          </span>
          <span className={`text-[9px] font-medium ${status.text}`}>
            {status.label}
          </span>
        </div>

        {/* Caption preview */}
        <p className="truncate text-[10px] leading-tight text-muted-foreground">
          {caption}
        </p>
      </div>

      {/* Media indicator */}
      {post.mediaUrls.length > 0 && (
        <div className="mt-0.5 shrink-0">
          <div className="flex h-4 w-4 items-center justify-center rounded bg-muted text-[8px] font-bold text-muted-foreground">
            {post.mediaUrls.length > 1 ? post.mediaUrls.length : "📷"}
          </div>
        </div>
      )}
    </div>
  );
}
