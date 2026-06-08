"use client";

import { useMemo } from "react";
import { PostCard } from "@/components/planner/post-card";
import type { PostItem } from "@/lib/actions/post";

interface WeeklyCalendarProps {
  weekStart: Date;
  posts: PostItem[];
  onCellClick: (date: Date, hour: number) => void;
}

const DAY_NAMES = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 8); // 08:00 - 23:00

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

function getPostDate(post: PostItem): Date | null {
  if (post.status === "SCHEDULED" && post.scheduledAt) return new Date(post.scheduledAt);
  if (post.status === "PUBLISHED" && post.publishedAt) return new Date(post.publishedAt);
  if (post.status === "PUBLISHING" && post.scheduledAt) return new Date(post.scheduledAt);
  if (post.status === "FAILED" && post.scheduledAt) return new Date(post.scheduledAt);
  if (post.status === "DRAFT" && post.createdAt) return new Date(post.createdAt);
  return null;
}

export function WeeklyCalendar({
  weekStart,
  posts,
  onCellClick,
}: WeeklyCalendarProps): React.ReactElement {
  // Generate 7 days
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  // Group posts by day+hour
  const postMap = useMemo(() => {
    const map = new Map<string, PostItem[]>();
    for (const post of posts) {
      const date = getPostDate(post);
      if (!date) continue;

      // Check if post falls within this week
      const dayIndex = days.findIndex((d) => isSameDay(d, date));
      if (dayIndex === -1) continue;

      const hour = date.getHours();
      const key = `${dayIndex}-${hour}`;
      const existing = map.get(key) ?? [];
      existing.push(post);
      map.set(key, existing);
    }
    return map;
  }, [posts, days]);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card/50 backdrop-blur-sm">
      {/* Day header row */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border bg-muted/30">
        <div className="border-r border-border p-2" />
        {days.map((day, i) => {
          const today = isToday(day);
          return (
            <div
              key={i}
              className={`border-r border-border p-2 text-center last:border-r-0 ${
                today ? "bg-primary/5" : ""
              }`}
            >
              <div className="text-xs font-medium text-muted-foreground">
                {DAY_NAMES[i]}
              </div>
              <div
                className={`mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                  today
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground"
                }`}
              >
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="max-h-[600px] overflow-y-auto">
        {HOURS.map((hour) => (
          <div
            key={hour}
            className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/50 last:border-b-0"
          >
            {/* Hour label */}
            <div className="flex items-start justify-end border-r border-border p-1.5 pr-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                {String(hour).padStart(2, "0")}:00
              </span>
            </div>

            {/* Day cells */}
            {days.map((day, dayIndex) => {
              const key = `${dayIndex}-${hour}`;
              const cellPosts = postMap.get(key) ?? [];
              const today = isToday(day);

              return (
                <button
                  key={dayIndex}
                  type="button"
                  onClick={() => onCellClick(day, hour)}
                  className={`group relative min-h-[52px] border-r border-border/50 p-0.5 text-left transition-colors last:border-r-0 hover:bg-muted/40 ${
                    today ? "bg-primary/[0.02]" : ""
                  }`}
                  id={`calendar-cell-${dayIndex}-${hour}`}
                >
                  {/* Posts in this cell */}
                  {cellPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}

                  {/* Hover indicator */}
                  {cellPosts.length === 0 && (
                    <div className="flex h-full items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <span className="text-xs font-bold">+</span>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
