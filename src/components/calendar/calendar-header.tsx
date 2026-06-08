"use client";

import { ChevronLeft, ChevronRight, Plus, CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CalendarHeaderProps {
  currentPeriodText: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  viewMode: "month" | "week";
  onViewModeChange: (mode: "month" | "week") => void;
  onNewPost: () => void;
}

export function CalendarHeader({
  currentPeriodText,
  onPrev,
  onNext,
  onToday,
  viewMode,
  onViewModeChange,
  onNewPost,
}: CalendarHeaderProps): React.ReactElement {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
      {/* Date Navigation & Title */}
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold tracking-tight min-w-[140px]">
          {currentPeriodText}
        </h2>
        <div className="flex items-center rounded-lg border border-border bg-card p-0.5 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrev}
            className="h-8 w-8"
            aria-label="Önceki"
            id="calendar-nav-prev"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            onClick={onToday}
            className="h-8 px-3 text-xs font-semibold"
            id="calendar-nav-today"
          >
            Bugün
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNext}
            className="h-8 w-8"
            aria-label="Sonraki"
            id="calendar-nav-next"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* View Toggle & Action CTA */}
      <div className="flex items-center gap-3 self-end sm:self-auto">
        <div className="flex items-center rounded-lg border border-border bg-card p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => onViewModeChange("month")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
              viewMode === "month"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            id="calendar-toggle-month"
          >
            Ay
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("week")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
              viewMode === "week"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            id="calendar-toggle-week"
          >
            Hafta
          </button>
        </div>

        <Button
          onClick={onNewPost}
          className="font-semibold"
          id="calendar-header-new-post"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Yeni Gönderi
        </Button>
      </div>
    </div>
  );
}
