"use client";

import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  List,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WeeklyCalendar } from "@/components/planner/weekly-calendar";
import { CreatePostPanel } from "@/components/planner/create-post-panel";
import type { PostItem } from "@/lib/actions/post";
import type { Platform } from "@/generated/prisma/client";

// ---- Types ----

export interface ConnectedAccount {
  id: string;
  platform: Platform;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

interface PlannerClientProps {
  brandId: string;
  brandName: string;
  initialPosts: PostItem[];
  connectedAccounts: ConnectedAccount[];
}

// ---- Helpers ----

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekEnd(start: Date): Date {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

function formatWeekRange(start: Date, end: Date): string {
  const months = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
  ];
  const sMonth = months[start.getMonth()]!;
  const eMonth = months[end.getMonth()]!;

  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()} - ${end.getDate()} ${sMonth} ${start.getFullYear()}`;
  }
  return `${start.getDate()} ${sMonth} - ${end.getDate()} ${eMonth} ${end.getFullYear()}`;
}

function isThisWeek(start: Date): boolean {
  const now = new Date();
  const currentWeekStart = getWeekStart(now);
  return start.getTime() === currentWeekStart.getTime();
}

// ---- Component ----

export function PlannerClient({
  brandId,
  brandName,
  initialPosts,
  connectedAccounts,
}: PlannerClientProps): React.ReactElement {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getWeekStart(new Date()));
  const currentWeekEnd = useMemo(() => getWeekEnd(currentWeekStart), [currentWeekStart]);
  const [activeTab, setActiveTab] = useState("calendar");

  // Post creation panel
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  // Posts state (updated after creation)
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);

  // Navigation
  function goToPreviousWeek(): void {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  }

  function goToNextWeek(): void {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  }

  function goToThisWeek(): void {
    setCurrentWeekStart(getWeekStart(new Date()));
  }

  // Open panel for new post
  function openNewPost(date?: Date, hour?: number): void {
    setSelectedDate(date ?? null);
    setSelectedHour(hour ?? null);
    setPanelOpen(true);
  }

  // Callback after post created
  function handlePostCreated(newPost: PostItem): void {
    setPosts((prev) => [...prev, newPost]);
    setPanelOpen(false);
  }

  return (
    <div className="space-y-4">
      {/* ---- Top Bar ---- */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/50 backdrop-blur-sm">
            <TabsTrigger value="calendar" className="gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              Takvim
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-1.5">
              <List className="h-3.5 w-3.5" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="drafts" className="gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Taslaklar
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Week Navigator */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={goToPreviousWeek}
            id="planner-prev-week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <button
            type="button"
            onClick={goToThisWeek}
            className={`min-w-[180px] rounded-lg border px-3 py-1.5 text-center text-sm font-medium transition-colors ${
              isThisWeek(currentWeekStart)
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-card hover:bg-muted"
            }`}
            id="planner-week-label"
          >
            {isThisWeek(currentWeekStart) && (
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-primary" />
            )}
            {formatWeekRange(currentWeekStart, currentWeekEnd)}
          </button>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={goToNextWeek}
            id="planner-next-week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* New Post Button */}
        <Button
          onClick={() => openNewPost()}
          className="bg-gradient-to-r from-violet-600 to-blue-600 font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:scale-[1.02]"
          id="planner-new-post"
        >
          <Plus className="mr-2 h-4 w-4" />
          Yeni Paylaşım
        </Button>
      </div>

      {/* ---- Calendar View ---- */}
      {activeTab === "calendar" && (
        <WeeklyCalendar
          weekStart={currentWeekStart}
          posts={posts}
          onCellClick={openNewPost}
        />
      )}

      {/* ---- List View (Placeholder) ---- */}
      {activeTab === "list" && (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-card/50">
          <p className="text-sm text-muted-foreground">Liste görünümü yakında eklenecek</p>
        </div>
      )}

      {/* ---- Drafts View (Placeholder) ---- */}
      {activeTab === "drafts" && (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-card/50">
          <p className="text-sm text-muted-foreground">
            {posts.filter((p) => p.status === "DRAFT").length} taslak gönderi
          </p>
        </div>
      )}

      {/* ---- Create Post Panel ---- */}
      <CreatePostPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        brandId={brandId}
        connectedAccounts={connectedAccounts}
        initialDate={selectedDate}
        initialHour={selectedHour}
        onPostCreated={handlePostCreated}
      />
    </div>
  );
}
