"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Heart, MessageCircle, Send, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";

interface InstagramPreviewProps {
  username: string;
  avatarUrl: string | null;
  content: string;
  mediaUrl: string | null;
  mediaUrls?: string[];
  activeIndex?: number;
  onSlideChange?: (index: number) => void;
}

export function InstagramPreview({
  username,
  avatarUrl,
  content,
  mediaUrl,
  mediaUrls,
  activeIndex,
  onSlideChange,
}: InstagramPreviewProps): React.ReactElement {
  const displayName = username.replace("@", "");
  const initial = displayName.charAt(0).toUpperCase();

  // Carousel state — controlled or uncontrolled
  const allMedia = mediaUrls && mediaUrls.length > 0 ? mediaUrls : mediaUrl ? [mediaUrl] : [];
  const isCarousel = allMedia.length > 1;
  const [internalSlide, setInternalSlide] = useState(0);

  // Use external index if provided, otherwise internal
  const activeSlide = activeIndex !== undefined ? activeIndex : internalSlide;

  function setActiveSlide(index: number | ((prev: number) => number)): void {
    const newIndex = typeof index === "function" ? index(activeSlide) : index;
    const clamped = Math.max(0, Math.min(allMedia.length - 1, newIndex));
    setInternalSlide(clamped);
    onSlideChange?.(clamped);
  }

  const trackRef = useRef<HTMLDivElement>(null);

  // Clamp when media count changes
  useEffect(() => {
    if (activeSlide >= allMedia.length && allMedia.length > 0) {
      setActiveSlide(allMedia.length - 1);
    }
  }, [allMedia.length, activeSlide]);

  // Smooth scroll to active slide
  useEffect(() => {
    if (trackRef.current) {
      const el = trackRef.current;
      const slideWidth = el.offsetWidth;
      el.scrollTo({ left: activeSlide * slideWidth, behavior: "smooth" });
    }
  }, [activeSlide]);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => prev - 1);
  }, []);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => prev + 1);
  }, [allMedia.length]);

  // Touch swipe support
  const touchStartX = useRef<number | null>(null);

  function handleTouchStart(e: React.TouchEvent): void {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent): void {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-pink-500/30"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-xs font-bold text-white">
            {initial}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold">{displayName}</span>
        </div>
        <span className="shrink-0 text-muted-foreground">•••</span>
      </div>

      {/* Media — single or carousel */}
      {allMedia.length > 0 ? (
        <div
          className="relative w-full overflow-hidden bg-black"
          style={{ aspectRatio: "1 / 1" }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Slide track */}
          <div
            ref={trackRef}
            className="flex h-full w-full snap-x snap-mandatory overflow-hidden"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {allMedia.map((url, i) => (
              <div
                key={`slide-${i}`}
                className="h-full w-full shrink-0 snap-center"
              >
                <img
                  src={url}
                  alt={`Slide ${i + 1}`}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              </div>
            ))}
          </div>

          {/* Carousel arrows */}
          {isCarousel && (
            <>
              {activeSlide > 0 && (
                <button
                  type="button"
                  onClick={prevSlide}
                  className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition-all hover:bg-white hover:scale-110"
                >
                  <ChevronLeft className="h-4 w-4 text-black" />
                </button>
              )}
              {activeSlide < allMedia.length - 1 && (
                <button
                  type="button"
                  onClick={nextSlide}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition-all hover:bg-white hover:scale-110"
                >
                  <ChevronRight className="h-4 w-4 text-black" />
                </button>
              )}

              {/* Slide counter badge */}
              <div className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                {activeSlide + 1}/{allMedia.length}
              </div>
            </>
          )}
        </div>
      ) : (
        <div
          className="flex items-center justify-center bg-gradient-to-br from-muted/30 to-muted/60"
          style={{ aspectRatio: "1 / 1" }}
        >
          <div className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted/50">
              <svg className="h-6 w-6 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-[11px] text-muted-foreground/50">Medya ekleyin</p>
          </div>
        </div>
      )}

      {/* Action buttons + carousel dots */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-4">
          <Heart className="h-[22px] w-[22px] cursor-pointer text-foreground transition-colors hover:text-red-500" />
          <MessageCircle className="h-[22px] w-[22px] cursor-pointer text-foreground" />
          <Send className="h-[20px] w-[20px] cursor-pointer text-foreground" />
        </div>

        {/* Carousel dots */}
        {isCarousel && (
          <div className="flex items-center gap-[5px]">
            {allMedia.length <= 10 ? (
              allMedia.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveSlide(i)}
                  className={`rounded-full transition-all duration-200 ${
                    i === activeSlide
                      ? "h-[6px] w-[6px] bg-blue-500"
                      : "h-[5px] w-[5px] bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))
            ) : (
              <span className="text-[10px] font-medium text-muted-foreground">
                {activeSlide + 1} / {allMedia.length}
              </span>
            )}
          </div>
        )}

        <Bookmark className="h-[22px] w-[22px] cursor-pointer text-foreground transition-colors hover:text-foreground/70" />
      </div>

      {/* Likes */}
      <div className="px-3">
        <p className="text-[13px] font-semibold">0 beğenme</p>
      </div>

      {/* Caption */}
      <div className="px-3 pb-3 pt-1">
        {content ? (
          <p className="text-[13px] leading-[18px]">
            <span className="font-semibold">{displayName}</span>{" "}
            <span className="whitespace-pre-wrap break-words">
              {content.length > 150 ? content.slice(0, 150) + "..." : content}
            </span>
          </p>
        ) : (
          <p className="text-[13px] italic text-muted-foreground/40">
            Metin yazın...
          </p>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground">şimdi</p>
      </div>
    </div>
  );
}
