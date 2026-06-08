"use client";

import { useEffect, useState, useTransition } from "react";
import {
  CalendarRange,
  Clock,
  Trash2,
  X,
  Plus,
  Compass,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { deletePost, getPostsByDateRange } from "@/lib/actions/post";
import type { PostItem } from "@/lib/actions/post";
import type { Platform, PostStatus } from "@/generated/prisma/client";
import { CalendarHeader } from "@/components/calendar/calendar-header";
import { CalendarPostPill } from "@/components/calendar/calendar-post-pill";
import { PostComposer } from "@/components/posts/post-composer";
import { cn } from "@/lib/utils";

// ---- Platform Mapping Config ----
const PLATFORM_LABELS: Record<Platform, string> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  TWITTER: "X (Twitter)",
  LINKEDIN: "LinkedIn",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  PINTEREST: "Pinterest",
};

const PLATFORM_COLORS: Record<Platform, string> = {
  INSTAGRAM: "#E4405F",
  FACEBOOK: "#1877F2",
  TWITTER: "#657786",
  LINKEDIN: "#0A66C2",
  TIKTOK: "#00f2ea",
  YOUTUBE: "#FF0000",
  PINTEREST: "#E60023",
};

interface ContentCalendarProps {
  brandId: string;
  connectedAccounts: Array<{ id: string; platform: Platform; username: string }>;
}

export function ContentCalendar({
  brandId,
  connectedAccounts,
}: ContentCalendarProps): React.ReactElement {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  
  // States for active actions & modals
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerDate, setComposerDate] = useState<string>("");
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Db posts & mock posts states
  const [dbPosts, setDbPosts] = useState<PostItem[]>([]);
  const [mockPosts, setMockPosts] = useState<any[]>([]);
  const [isPending, startTransition] = useTransition();

  // Load mock data once on init
  useEffect(() => {
    setMockPosts(generateMockCalendarPosts(currentDate));
  }, []);

  // Fetch db posts for the visible date range
  useEffect(() => {
    loadDbPosts();
  }, [currentDate, viewMode]);

  function loadDbPosts(): void {
    const range = getVisibleRange(currentDate, viewMode);
    startTransition(async () => {
      const posts = await getPostsByDateRange(brandId, range.start.toISOString(), range.end.toISOString());
      setDbPosts(posts);
    });
  }

  // Merge db posts and mock posts, filtering out soft-deleted mock items
  const allPosts = [
    ...dbPosts,
    ...mockPosts.filter((mp) => !mp.deleted),
  ];

  // ---- Date Helpers ----
  const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", 
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  const currentYear = currentDate.getFullYear();
  const currentMonthIdx = currentDate.getMonth();

  // Period label e.g., "Mayıs 2026"
  const currentPeriodText = `${months[currentMonthIdx] || ""} ${currentYear}`;

  // Month navigation
  function handlePrev(): void {
    setCurrentDate((prev) => {
      const copy = new Date(prev);
      if (viewMode === "month") {
        copy.setMonth(copy.getMonth() - 1);
      } else {
        copy.setDate(copy.getDate() - 7);
      }
      return copy;
    });
  }

  function handleNext(): void {
    setCurrentDate((prev) => {
      const copy = new Date(prev);
      if (viewMode === "month") {
        copy.setMonth(copy.getMonth() + 1);
      } else {
        copy.setDate(copy.getDate() + 7);
      }
      return copy;
    });
  }

  function handleToday(): void {
    setCurrentDate(new Date());
  }

  // ---- Grid Generation ----
  const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  interface GridCell {
    day: number;
    isCurrentMonth: boolean;
    date: Date;
  }

  function generateCells(): GridCell[] {
    if (viewMode === "month") {
      const firstDayOfMonth = new Date(currentYear, currentMonthIdx, 1);
      const lastDayOfMonth = new Date(currentYear, currentMonthIdx + 1, 0);

      // getDay: Sunday = 0, Monday = 1 ... adjust so Mon = 0, Sun = 6
      let startDayIdx = firstDayOfMonth.getDay();
      startDayIdx = startDayIdx === 0 ? 6 : startDayIdx - 1;

      const daysInMonth = lastDayOfMonth.getDate();
      const prevMonthLastDay = new Date(currentYear, currentMonthIdx, 0).getDate();

      const cells: GridCell[] = [];

      // Prev month filler
      for (let i = startDayIdx - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        cells.push({
          day,
          isCurrentMonth: false,
          date: new Date(currentYear, currentMonthIdx - 1, day),
        });
      }

      // Current month days
      for (let i = 1; i <= daysInMonth; i++) {
        cells.push({
          day: i,
          isCurrentMonth: true,
          date: new Date(currentYear, currentMonthIdx, i),
        });
      }

      // Next month filler to complete full grid row multiplier of 7 (35 or 42 cells)
      const currentGridSize = cells.length;
      const totalGridSize = currentGridSize <= 35 ? 35 : 42;
      const nextMonthFillerDays = totalGridSize - currentGridSize;

      for (let i = 1; i <= nextMonthFillerDays; i++) {
        cells.push({
          day: i,
          isCurrentMonth: false,
          date: new Date(currentYear, currentMonthIdx + 1, i),
        });
      }

      return cells;
    } else {
      // Week View cells
      const dayOfWeekIdx = currentDate.getDay();
      // Distance to Monday
      const distanceToMon = dayOfWeekIdx === 0 ? -6 : 1 - dayOfWeekIdx;
      
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() + distanceToMon);

      const cells: GridCell[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        cells.push({
          day: d.getDate(),
          isCurrentMonth: d.getMonth() === currentMonthIdx,
          date: d,
        });
      }
      return cells;
    }
  }

  const cells = generateCells();

  // Find posts allocated to specific days
  function getPostsForDate(date: Date): any[] {
    const targetDateStr = date.toISOString().split("T")[0];
    return allPosts.filter((post) => {
      const postDate = post.scheduledAt || post.publishedAt || post.createdAt;
      if (!postDate) return false;
      const postDateStr = new Date(postDate).toISOString().split("T")[0];
      return postDateStr === targetDateStr;
    });
  }

  // Handle clicking empty cell spaces to launch composer
  function handleCellClick(date: Date): void {
    // format as YYYY-MM-DDThh:mm matching input datetime-local
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const targetIso = `${date.toISOString().split("T")[0]}T${hours}:${minutes}`;

    setComposerDate(targetIso);
    setComposerOpen(true);
  }

  function handlePostClick(e: React.MouseEvent, post: any): void {
    e.stopPropagation(); // prevent triggering cell click
    setSelectedPost(post);
    setDetailOpen(true);
  }

  // Handles post deletion (mock / database)
  async function handleDeletePost(): Promise<void> {
    if (!selectedPost) return;

    if (selectedPost.id.startsWith("mock_cal_post_")) {
      // Mock post deletion (local state)
      setMockPosts((prev) =>
        prev.map((p) => (p.id === selectedPost.id ? { ...p, deleted: true } : p))
      );
      setDetailOpen(false);
      setSelectedPost(null);
    } else {
      // Database post soft delete
      const res = await deletePost(selectedPost.id);
      if (res.success) {
        loadDbPosts();
        setDetailOpen(false);
        setSelectedPost(null);
      }
    }
  }

  // Compares exact day logic
  function isToday(date: Date): boolean {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  function isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6; // Sun = 0, Sat = 6
  }

  return (
    <div className="space-y-6">
      {/* Calendar Header Controls */}
      <CalendarHeader
        currentPeriodText={currentPeriodText}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onNewPost={() => {
          setComposerDate("");
          setComposerOpen(true);
        }}
      />

      {/* --- VIEW: DESKTOP GRID --- */}
      <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden shadow-xs">
        {/* Day Name Header Row */}
        <div className="grid grid-cols-7 border-b border-border bg-muted/40">
          {weekdays.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid Cells */}
        <div className="grid grid-cols-7 bg-border/20 divide-x divide-y divide-border">
          {cells.map((cell, idx) => {
            const dayPosts = getPostsForDate(cell.date);
            const activeToday = isToday(cell.date);
            const weekend = isWeekend(cell.date);

            return (
              <div
                key={idx}
                onClick={() => handleCellClick(cell.date)}
                className={cn(
                  "min-h-[120px] p-2 flex flex-col justify-between transition-colors duration-150 cursor-pointer relative hover:bg-muted/30 select-none group",
                  !cell.isCurrentMonth && "opacity-40 bg-muted/5",
                  cell.isCurrentMonth && weekend && "bg-muted/10",
                  activeToday && "bg-primary/5 font-semibold border-2 border-primary/45 rounded-lg z-10"
                )}
              >
                {/* Date display label */}
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "text-xs flex h-5 w-5 items-center justify-center rounded-full font-semibold",
                      activeToday ? "bg-primary text-white" : "text-foreground/75"
                    )}
                  >
                    {cell.day}
                  </span>
                  
                  {/* Hover Cell Quick Add button */}
                  <span className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-opacity duration-150">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Day posts pills */}
                <div className="mt-2 space-y-1 overflow-y-auto max-h-[84px] custom-scrollbar">
                  {dayPosts.map((post) => (
                    <CalendarPostPill
                      key={post.id}
                      post={post}
                      onClick={(e) => handlePostClick(e, post)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- VIEW: MOBILE LIST --- */}
      <div className="block md:hidden space-y-4">
        <p className="text-xs text-muted-foreground font-medium uppercase px-1">
          Gönderi Akışı ({viewMode === "month" ? "Bu Ay" : "Bu Hafta"})
        </p>
        <div className="space-y-3">
          {cells
            .filter((cell) => getPostsForDate(cell.date).length > 0)
            .map((cell) => {
              const dayPosts = getPostsForDate(cell.date);
              const activeToday = isToday(cell.date);

              return (
                <div
                  key={cell.date.toISOString()}
                  className={cn(
                    "rounded-xl border border-border bg-card p-4 space-y-3",
                    activeToday && "border-primary bg-primary/5"
                  )}
                >
                  <div className="flex items-center justify-between border-b border-border/50 pb-2">
                    <span className="text-sm font-bold flex items-center gap-1.5">
                      {cell.day} {months[cell.date.getMonth()]} {cell.date.getFullYear()}
                      {activeToday && (
                        <span className="text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                          Bugün
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {dayPosts.length} gönderi
                    </span>
                  </div>

                  <div className="space-y-2">
                    {dayPosts.map((post) => {
                      const platformColor = post.platform ? PLATFORM_COLORS[post.platform as Platform] : "#7c3aed";
                      return (
                        <div
                          key={post.id}
                          onClick={(e) => handlePostClick(e, post)}
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/40 hover:bg-muted/70 transition-colors"
                        >
                          <span
                            className="h-8 w-1 shrink-0 rounded-full"
                            style={{ backgroundColor: platformColor }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-foreground/80 font-medium line-clamp-2">
                              {post.content || "(Boş İçerik)"}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                              <span className="font-semibold text-primary uppercase text-[10px]">
                                {post.platform ? PLATFORM_LABELS[post.platform as Platform] : "Genel"}
                              </span>
                              <span>·</span>
                              <span className="capitalize">{post.status.toLowerCase()}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          {cells.filter((cell) => getPostsForDate(cell.date).length > 0).length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-border py-12 text-center bg-card">
              <CalendarRange className="mx-auto h-8 w-8 text-muted-foreground/45" />
              <p className="mt-2.5 text-sm text-muted-foreground">
                Bu tarih aralığında planlanmış gönderi bulunmamaktadır.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setComposerDate("");
                  setComposerOpen(true);
                }}
              >
                İlk Gönderiyi Planla
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* --- MODAL: POST COMPOSER --- */}
      <PostComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        brandId={brandId}
        connectedAccounts={connectedAccounts}
        onCreated={loadDbPosts}
        initialDate={composerDate}
      />

      {/* --- MODAL: POST DETAILS --- */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5">
              {selectedPost?.platform && (
                <span
                  className="h-3.5 w-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: PLATFORM_COLORS[selectedPost.platform as Platform] }}
                />
              )}
              {selectedPost?.platform
                ? `${PLATFORM_LABELS[selectedPost.platform as Platform]} Gönderisi`
                : "Genel Gönderi"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Content text preview */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-sm text-foreground/95 whitespace-pre-wrap leading-relaxed">
                {selectedPost?.content || "(Boş İçerik)"}
              </p>
            </div>

            {/* Post meta rows */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <p className="text-muted-foreground">Durum</p>
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      selectedPost?.status === "PUBLISHED"
                        ? "bg-emerald-500"
                        : selectedPost?.status === "SCHEDULED"
                          ? "bg-blue-500"
                          : "bg-muted-foreground/60"
                    )}
                  />
                  <span className="capitalize">{selectedPost?.status.toLowerCase()}</span>
                </div>
              </div>

              {selectedPost?.scheduledAt && (
                <div className="space-y-1">
                  <p className="text-muted-foreground">Planlanan Tarih</p>
                  <p className="font-medium text-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    {new Date(selectedPost.scheduledAt).toLocaleString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}

              {selectedPost?.publishedAt && (
                <div className="space-y-1">
                  <p className="text-muted-foreground">Yayınlanma Tarihi</p>
                  <p className="font-medium text-foreground flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    {new Date(selectedPost.publishedAt).toLocaleString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex sm:justify-between items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={handleDeletePost}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Gönderiyi Sil
            </Button>
            <Button variant="outline" size="sm" onClick={() => setDetailOpen(false)}>
              Kapat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- Date Window calculation helper ----
function getVisibleRange(currentDate: Date, viewMode: "month" | "week"): { start: Date; end: Date } {
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  if (viewMode === "month") {
    // Give a buffer: previous month, current month, next month
    const start = new Date(currentYear, currentMonth - 1, 1);
    const end = new Date(currentYear, currentMonth + 2, 0); // last day of next month
    return { start, end };
  } else {
    // Give a buffer: start of this week, end of this week
    const dayOfWeek = currentDate.getDay();
    const distanceToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() + distanceToMon);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }
}

// ---- MOCK DATA GENERATOR (Distributed for calendar visuals) ----
function generateMockCalendarPosts(dateRef: Date): any[] {
  const posts = [];
  const platforms: Platform[] = ["INSTAGRAM", "FACEBOOK", "TWITTER", "LINKEDIN", "TIKTOK"];
  const statuses: PostStatus[] = ["DRAFT", "SCHEDULED", "PUBLISHED"];
  const contents = [
    "Haftalık sosyal medya bültenimiz yayında! 📊 Detaylar blog sitemizde.",
    "OmniX ile sosyal medyada zaman tasarrufu yapın! 🚀 composer test",
    "Yeni entegrasyonlarımızı incelediniz mi? 💻 smart links ve inbox",
    "Pazarlamada en sık yapılan 5 hata! 📝 Thread yayında.",
    "Tüm OmniX ekibi olarak mutlu ve huzurlu hafta sonları dileriz! 🎉☕️",
  ];

  const year = dateRef.getFullYear();
  const month = dateRef.getMonth();

  // Create 6 mock posts distributed over the current month
  for (let i = 0; i < 6; i++) {
    const platform = platforms[i % platforms.length] as Platform;
    const status = statuses[i % statuses.length] as PostStatus;
    const content = contents[i % contents.length] || `Gönderi #${i + 1}`;
    
    // Choose days: 4, 8, 12, 16, 20, 24
    const targetDay = 4 + (i * 4);
    const targetDate = new Date(year, month, targetDay, 10, 30);
    
    posts.push({
      id: `mock_cal_post_${i}`,
      content,
      status,
      platform,
      scheduledAt: status === "SCHEDULED" ? targetDate : null,
      publishedAt: status === "PUBLISHED" ? targetDate : null,
      createdAt: targetDate,
      socialAccount: {
        id: `sa_${platform.toLowerCase()}`,
        username: `@omni_${platform.toLowerCase()}`,
        platform,
      },
    });
  }
  return posts;
}
