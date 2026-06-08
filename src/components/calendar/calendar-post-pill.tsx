"use client";

import type { Platform, PostStatus } from "@/generated/prisma/client";

interface CalendarPostPillProps {
  post: {
    id: string;
    content: string | null;
    status: PostStatus;
    platform: Platform | null;
  };
  onClick: (e: React.MouseEvent) => void;
}

const PLATFORM_COLORS: Record<Platform, string> = {
  INSTAGRAM: "#E4405F",
  FACEBOOK: "#1877F2",
  TWITTER: "#657786", // gray/slate for x
  LINKEDIN: "#0A66C2",
  TIKTOK: "#00f2ea",
  YOUTUBE: "#FF0000",
  PINTEREST: "#E60023",
};

const STATUS_DOT_COLORS: Record<PostStatus, string> = {
  DRAFT: "bg-muted-foreground/50",
  SCHEDULED: "bg-blue-500",
  PUBLISHING: "bg-amber-500",
  PUBLISHED: "bg-emerald-500",
  FAILED: "bg-rose-500",
};

export function CalendarPostPill({ post, onClick }: CalendarPostPillProps): React.ReactElement {
  const platformColor = post.platform ? PLATFORM_COLORS[post.platform] : "hsl(var(--muted-foreground))";
  const dotColorClass = STATUS_DOT_COLORS[post.status] || "bg-muted-foreground";

  const contentSnippet = post.content
    ? post.content.length > 25
      ? `${post.content.substring(0, 25)}…`
      : post.content
    : "(Boş İçerik)";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full items-center gap-1.5 rounded bg-muted/40 hover:bg-muted/70 px-2 py-1 text-left transition-all duration-150 border border-border/20 hover:border-border hover:shadow-xs cursor-pointer select-none"
    >
      {/* Left Platform Accent Bar */}
      <span
        className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l"
        style={{ backgroundColor: platformColor }}
      />
      
      {/* Status Dot */}
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColorClass}`} />
      
      {/* Snippet */}
      <span className="truncate text-[10px] font-medium text-foreground/80 group-hover:text-foreground">
        {contentSnippet}
      </span>
    </button>
  );
}
