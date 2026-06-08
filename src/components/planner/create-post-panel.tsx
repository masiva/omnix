"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Clock,
  Send,
  Save,
  Loader2,
  ImagePlus,
  Hash,
  Smile,
  MapPin,
  Link2,
  ChevronDown,
  Monitor,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/shared/platform-icons";
import { InstagramPreview } from "@/components/planner/instagram-preview";
import { createPost } from "@/lib/actions/post";
import type { PostItem } from "@/lib/actions/post";
import type { Platform } from "@/generated/prisma/client";
import type { ConnectedAccount } from "@/components/planner/planner-client";

// ---- Types ----

interface MediaFile {
  url: string;
  path: string;
  name: string;
  type: string;
  preview: string;
  uploading?: boolean;
}

const MAX_MEDIA_FILES = 10; // Instagram carousel limiti

interface CreatePostPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string;
  connectedAccounts: ConnectedAccount[];
  initialDate: Date | null;
  initialHour: number | null;
  onPostCreated: (post: PostItem) => void;
}

// Per-platform post types
interface PostTypeOption {
  value: string;
  label: string;
  description: string;
}

const PLATFORM_POST_TYPES: Record<string, PostTypeOption[]> = {
  FACEBOOK: [
    { value: "POST", label: "Post", description: "Standart gönderi" },
    { value: "REEL", label: "Reel", description: "Video paylaşımı" },
    { value: "STORY", label: "Story", description: "Geçici gönderi (24 saat)" },
  ],
  INSTAGRAM: [
    { value: "POST", label: "Post", description: "Resim veya carousel" },
    { value: "REEL", label: "Reel", description: "Video paylaşımı" },
    { value: "TRIAL_REEL", label: "Trial Reel", description: "Önce takipçi olmayanlara göster" },
    { value: "STORY", label: "Story", description: "Geçici gönderi (24 saat)" },
  ],
  YOUTUBE: [
    { value: "VIDEO", label: "Video", description: "Standart YouTube videosu" },
    { value: "SHORT", label: "Short", description: "Kısa dikey video" },
  ],
  TWITTER: [
    { value: "TWEET", label: "Tweet", description: "Standart tweet" },
  ],
  TIKTOK: [
    { value: "VIDEO", label: "Video", description: "Standart TikTok videosu" },
  ],
};

// Character limits per platform + postType
function getCharLimit(platform: string, postType: string): number {
  if (platform === "TWITTER") return 280;
  if (platform === "YOUTUBE") return 5000;
  if (platform === "FACEBOOK") return 63206;
  if (platform === "LINKEDIN") return 3000;
  // Instagram & TikTok
  return 2200;
}

const ALL_PLATFORMS: Platform[] = ["FACEBOOK", "INSTAGRAM", "YOUTUBE", "TWITTER", "TIKTOK"];

// ---- Component ----

export function CreatePostPanel({
  open,
  onOpenChange,
  brandId,
  connectedAccounts,
  initialDate,
  initialHour,
  onPostCreated,
}: CreatePostPanelProps): React.ReactElement | null {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Animation state
  const [visible, setVisible] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    if (open) {
      setVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimateIn(true));
      });
    } else {
      setAnimateIn(false);
      const timer = setTimeout(() => setVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Platform selection
  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(() => {
    const first = connectedAccounts[0];
    return first ? new Set([first.id]) : new Set<string>();
  });

  // Content
  const [content, setContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Schedule
  const [publishNow, setPublishNow] = useState(true);
  const [scheduleDate, setScheduleDate] = useState(() => {
    if (initialDate) {
      const d = new Date(initialDate);
      if (initialHour !== null) d.setHours(initialHour, 0, 0, 0);
      return d.toISOString().slice(0, 16);
    }
    return "";
  });

  // Preview
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [previewPlatform, setPreviewPlatform] = useState<Platform>("INSTAGRAM");
  const [previewMediaIndex, setPreviewMediaIndex] = useState(0);

  // Submit
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showActions, setShowActions] = useState(false);

  // Per-platform post types
  const [platformPostTypes, setPlatformPostTypes] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    for (const p of ALL_PLATFORMS) {
      const types = PLATFORM_POST_TYPES[p];
      defaults[p] = types?.[0]?.value ?? "POST";
    }
    return defaults;
  });
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Max caption — min of all selected platforms
  const maxLength = Array.from(selectedAccounts).reduce((min, accId) => {
    const acc = connectedAccounts.find((a) => a.id === accId);
    if (!acc) return min;
    const pt = platformPostTypes[acc.platform] ?? "POST";
    const limit = getCharLimit(acc.platform, pt);
    return Math.min(min, limit);
  }, 63206);

  // Effective postType (from first selected platform)
  const effectivePostType = (() => {
    const firstAcc = connectedAccounts.find((a) => selectedAccounts.has(a.id));
    if (!firstAcc) return "POST";
    return platformPostTypes[firstAcc.platform] ?? "POST";
  })();

  // Connected platform IDs
  const connectedPlatforms = new Set(connectedAccounts.map((a) => a.platform));

  function getAccountForPlatform(platform: Platform): ConnectedAccount | undefined {
    return connectedAccounts.find((a) => a.platform === platform);
  }

  function togglePlatform(platform: Platform): void {
    const acc = getAccountForPlatform(platform);
    if (!acc) return;

    setSelectedAccounts((prev) => {
      const next = new Set(prev);
      if (next.has(acc.id)) {
        next.delete(acc.id);
      } else {
        next.add(acc.id);
      }
      return next;
    });
  }

  function isPlatformSelected(platform: Platform): boolean {
    const acc = getAccountForPlatform(platform);
    return acc ? selectedAccounts.has(acc.id) : false;
  }

  // Upload
  const handleFileUpload = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      const remaining = MAX_MEDIA_FILES - mediaFiles.length;

      if (remaining <= 0) {
        setError(`Maksimum ${MAX_MEDIA_FILES} medya yüklenebilir`);
        return;
      }

      const toUpload = fileArray.slice(0, remaining);
      if (fileArray.length > remaining) {
        setError(`Sadece ${remaining} dosya daha eklenebilir (max ${MAX_MEDIA_FILES})`);
      }

      setIsUploading(true);

      for (const file of toUpload) {
        const preview = URL.createObjectURL(file);

        // Add placeholder with uploading state
        const placeholder: MediaFile = {
          url: "",
          path: "",
          name: file.name,
          type: file.type,
          preview,
          uploading: true,
        };
        setMediaFiles((prev) => [...prev, placeholder]);

        try {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("brandId", brandId);

          const res = await fetch("/api/upload", { method: "POST", body: formData });
          const data = await res.json();

          if (!res.ok) {
            setError(data.error ?? "Dosya yüklenemedi");
            // Remove placeholder
            setMediaFiles((prev) => prev.filter((f) => f.preview !== preview || !f.uploading));
            continue;
          }

          // Replace placeholder with real data
          setMediaFiles((prev) =>
            prev.map((f) =>
              f.preview === preview && f.uploading
                ? { url: data.url as string, path: data.path as string, name: file.name, type: file.type, preview, uploading: false }
                : f
            )
          );
        } catch {
          setError("Dosya yüklenirken hata oluştu");
          setMediaFiles((prev) => prev.filter((f) => f.preview !== preview || !f.uploading));
        }
      }
      setIsUploading(false);
    },
    [brandId, mediaFiles.length]
  );

  function removeMedia(index: number): void {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  }

  // Drag & Drop reorder
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  function handleDragStart(e: React.DragEvent, index: number): void {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Set a transparent drag image
    const el = e.currentTarget as HTMLElement;
    e.dataTransfer.setDragImage(el, 40, 40);
  }

  function handleDragOver(e: React.DragEvent, index: number): void {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragIndex !== null && dragIndex !== index) {
      setDropTargetIndex(index);
    }
  }

  function handleDragLeave(): void {
    setDropTargetIndex(null);
  }

  function handleDrop(e: React.DragEvent, targetIndex: number): void {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      setDropTargetIndex(null);
      return;
    }

    setMediaFiles((prev) => {
      const next = [...prev];
      const [dragged] = next.splice(dragIndex, 1);
      if (dragged) {
        next.splice(targetIndex, 0, dragged);
      }
      return next;
    });

    setDragIndex(null);
    setDropTargetIndex(null);
  }

  function handleDragEnd(): void {
    setDragIndex(null);
    setDropTargetIndex(null);
  }

  // Submit
  async function handleSubmit(mode: "publish" | "schedule" | "draft"): Promise<void> {
    setIsSubmitting(true);
    setError(null);
    setShowActions(false);

    try {
      // When publishing, create as DRAFT first — publish API will handle status lifecycle
      const status = mode === "draft" ? "DRAFT" : mode === "schedule" ? "SCHEDULED" : "DRAFT";
      const accountIds = Array.from(selectedAccounts);
      const mediaUrls = mediaFiles.map((f) => f.url);

      const result = await createPost(
        brandId,
        content,
        accountIds,
        status,
        mode === "schedule" && scheduleDate ? scheduleDate : null,
        mediaUrls,
        effectivePostType
      );

      if (!result.success) {
        setError(result.error ?? "Gönderi oluşturulamadı");
        setIsSubmitting(false);
        return;
      }

      if (mode === "publish" && result.postIds) {
        const publishErrors: string[] = [];
        for (const postId of result.postIds) {
          try {
            const pubRes = await fetch(`/api/posts/${postId}/publish`, { method: "POST" });
            const pubData = await pubRes.json();
            if (!pubRes.ok) {
              console.error("[Publish] API error:", pubData);
              publishErrors.push(pubData.error ?? "Yayınlama başarısız");
            } else {
              console.log("[Publish] Success:", pubData);
            }
          } catch (err) {
            console.error("[Publish] Network error:", err);
            publishErrors.push("Bağlantı hatası");
          }
        }
        if (publishErrors.length > 0) {
          setError(publishErrors.join(", "));
          setIsSubmitting(false);
          return; // Keep overlay open so user sees the error
        }
      }

      const firstAccount = connectedAccounts.find((a) => selectedAccounts.has(a.id));
      const fakePost: PostItem = {
        id: result.postIds?.[0] ?? crypto.randomUUID(),
        content,
        mediaUrls,
        postType: effectivePostType,
        status: mode === "publish" ? "PUBLISHED" : mode === "schedule" ? "SCHEDULED" : "DRAFT",
        platform: (firstAccount?.platform ?? null) as Platform | null,
        scheduledAt: mode === "schedule" && scheduleDate ? new Date(scheduleDate) : null,
        publishedAt: mode === "publish" ? new Date() : null,
        createdAt: new Date(),
        socialAccount: firstAccount
          ? { id: firstAccount.id, username: firstAccount.username, platform: firstAccount.platform }
          : null,
      };

      onPostCreated(fakePost);
      router.refresh();

      setContent("");
      setMediaFiles([]);
      setPublishNow(true);
      setScheduleDate("");
    } catch {
      setError("Beklenmeyen bir hata oluştu");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleClose(): void {
    onOpenChange(false);
  }

  // Escape key
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      if (e.key === "Escape") handleClose();
    }
    if (open) {
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [open]);

  // Selected account for preview
  const previewAccount = connectedAccounts.find(
    (a) => a.platform === previewPlatform && selectedAccounts.has(a.id)
  ) ?? connectedAccounts.find((a) => selectedAccounts.has(a.id));

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          animateIn ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Overlay Content */}
      <div
        className={`relative z-10 flex h-[calc(100vh-48px)] w-[calc(100vw-48px)] max-w-[1200px] flex-col overflow-hidden rounded-2xl border border-border/50 bg-background shadow-2xl transition-all duration-300 ease-out ${
          animateIn ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        {/* ---- Header ---- */}
        <div className="flex items-center justify-between border-b border-border px-6 py-3">
          <h2 className="text-lg font-bold">Yeni Paylaşım</h2>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            id="close-create-post"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ---- Body (2 columns) ---- */}
        <div className="flex flex-1 overflow-hidden">
          {/* ==== LEFT: Editor ==== */}
          <div className="flex flex-1 flex-col border-r border-border">
            {/* Platform toggles with per-platform type dropdowns */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border/50 px-5 py-3">
              {ALL_PLATFORMS.map((platform) => {
                const connected = connectedPlatforms.has(platform);
                const selected = isPlatformSelected(platform);
                const types = PLATFORM_POST_TYPES[platform] ?? [];
                const currentType = platformPostTypes[platform] ?? "POST";
                const currentTypeLabel = types.find((t) => t.value === currentType)?.label ?? currentType;
                const hasMultipleTypes = types.length > 1;
                const isDropdownOpen = openDropdown === platform;

                return (
                  <div key={platform} className="relative">
                    <div
                      className={`flex items-center overflow-hidden rounded-lg border transition-all duration-200 ${
                        !connected
                          ? "cursor-not-allowed border-border/30 opacity-30"
                          : selected
                            ? "border-primary/40 bg-primary/10 shadow-sm"
                            : "border-border bg-card hover:border-border hover:bg-muted"
                      }`}
                    >
                      {/* Platform icon + toggle */}
                      <button
                        type="button"
                        disabled={!connected}
                        onClick={() => togglePlatform(platform)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 transition-colors ${
                          selected ? "text-foreground" : "text-muted-foreground"
                        }`}
                        title={connected ? undefined : "Önce bağlayın"}
                        id={`toggle-${platform.toLowerCase()}`}
                      >
                        <PlatformIcon platform={platform} size={18} />
                      </button>

                      {/* Type dropdown trigger */}
                      {connected && selected && (
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(isDropdownOpen ? null : platform)}
                          className={`flex items-center gap-1 border-l px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                            selected
                              ? "border-primary/20 text-primary hover:bg-primary/5"
                              : "border-border text-muted-foreground hover:bg-muted"
                          }`}
                          id={`type-dropdown-${platform.toLowerCase()}`}
                        >
                          {currentTypeLabel}
                          {hasMultipleTypes && (
                            <ChevronDown className={`h-3 w-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Type dropdown menu */}
                    {isDropdownOpen && hasMultipleTypes && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                        <div className="absolute left-0 top-full z-20 mt-1 w-52 overflow-hidden rounded-lg border border-border bg-popover shadow-xl">
                          {types.map((typeOpt) => (
                            <button
                              key={typeOpt.value}
                              type="button"
                              onClick={() => {
                                setPlatformPostTypes((prev) => ({ ...prev, [platform]: typeOpt.value }));
                                setOpenDropdown(null);
                              }}
                              className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted ${
                                currentType === typeOpt.value ? "bg-primary/5" : ""
                              }`}
                              id={`type-option-${platform.toLowerCase()}-${typeOpt.value.toLowerCase()}`}
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-medium">{typeOpt.label}</span>
                                  {currentType === typeOpt.value && (
                                    <span className="text-[10px] text-primary">✓</span>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted-foreground">{typeOpt.description}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Textarea — scrollable, capped height */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Ne paylaşmak istiyorsunuz? ✨"
                className="h-full min-h-[120px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
                id="post-content-editor"
              />
            </div>

            {/* Media strip — always visible, fixed position */}
            {mediaFiles.length > 0 && (
              <div className="shrink-0 border-t border-border/50 px-5 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Medya ({mediaFiles.length}/{MAX_MEDIA_FILES})
                    {mediaFiles.length > 1 && (
                      <span className="ml-1.5 rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-500">
                        Carousel
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-2">
                    {mediaFiles.length > 1 && (
                      <span className="text-[10px] text-muted-foreground/60">Sürükle-bırak ile sırala</span>
                    )}
                    {mediaFiles.length < MAX_MEDIA_FILES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs text-primary hover:underline"
                      >
                        + Daha ekle
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {mediaFiles.map((file, i) => {
                    const isDragging = dragIndex === i;
                    const isDropTarget = dropTargetIndex === i;

                    return (
                      <div
                        key={`media-${i}-${file.name}`}
                        draggable={!file.uploading && mediaFiles.length > 1}
                        onDragStart={(e) => handleDragStart(e, i)}
                        onDragOver={(e) => handleDragOver(e, i)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, i)}
                        onDragEnd={handleDragEnd}
                        className={`group relative shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                          isDragging
                            ? "scale-95 border-primary/50 opacity-40"
                            : isDropTarget
                              ? "border-primary ring-2 ring-primary/20"
                              : previewMediaIndex === i
                                ? "border-blue-500 ring-2 ring-blue-500/20"
                                : "border-border hover:border-muted-foreground/30"
                        } ${
                          !file.uploading && mediaFiles.length > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                        }`}
                        style={{ width: 72, height: 72 }}
                        onClick={() => setPreviewMediaIndex(i)}
                      >
                        {isDropTarget && dragIndex !== null && dragIndex > i && (
                          <div className="absolute -left-[5px] top-1 bottom-1 z-20 w-[3px] rounded-full bg-primary" />
                        )}
                        {isDropTarget && dragIndex !== null && dragIndex < i && (
                          <div className="absolute -right-[5px] top-1 bottom-1 z-20 w-[3px] rounded-full bg-primary" />
                        )}

                        {file.type.startsWith("video/") ? (
                          <video src={file.preview} className="pointer-events-none h-full w-full object-cover" />
                        ) : (
                          <img src={file.preview} alt={file.name} className="pointer-events-none h-full w-full object-cover" />
                        )}

                        {file.uploading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                            <Loader2 className="h-5 w-5 animate-spin text-white" />
                          </div>
                        )}

                        <div className={`absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white transition-colors ${
                          isDropTarget ? "bg-primary" : previewMediaIndex === i ? "bg-blue-500" : "bg-black/60"
                        }`}>
                          {i + 1}
                        </div>

                        {!file.uploading && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeMedia(i); }}
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Toolbar */}
            <div className="flex items-center gap-1 border-t border-border/50 px-5 py-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Medya ekle"
                disabled={mediaFiles.length >= MAX_MEDIA_FILES}
                id="toolbar-media"
              >
                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              </button>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title="Emoji" id="toolbar-emoji">
                <Smile className="h-4 w-4" />
              </button>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title="Hashtag" id="toolbar-hashtag">
                <Hash className="h-4 w-4" />
              </button>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title="Konum" id="toolbar-location">
                <MapPin className="h-4 w-4" />
              </button>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title="Link" id="toolbar-link">
                <Link2 className="h-4 w-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,video/mp4,image/webp"
                multiple
                className="hidden"
                onChange={(e) => { if (e.target.files) void handleFileUpload(e.target.files); }}
                id="post-media-input"
              />

              <div className="ml-auto flex items-center gap-2">
                <span className={`text-xs font-medium ${content.length > maxLength ? "text-red-500" : "text-muted-foreground"}`}>
                  {content.length} / {maxLength}
                </span>
              </div>
            </div>

            {/* Bottom action bar */}
            <div className="flex items-center justify-between border-t border-border bg-muted/20 px-5 py-3">
              <Button variant="ghost" size="sm" onClick={handleClose} id="cancel-post">
                İptal
              </Button>

              <div className="flex items-center gap-2">
                {/* Date picker (if scheduling) */}
                {!publishNow && (
                  <input
                    type="datetime-local"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                    min={new Date().toISOString().slice(0, 16)}
                    id="schedule-datetime"
                  />
                )}

                {/* Schedule toggle */}
                <button
                  type="button"
                  onClick={() => setPublishNow(!publishNow)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    !publishNow
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-500"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                  id="toggle-schedule"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {publishNow ? "Zamanla" : "Zamanlı"}
                </button>

                {/* Main action button with dropdown */}
                <div className="relative">
                  <div className="flex overflow-hidden rounded-lg">
                    <Button
                      onClick={() => void handleSubmit(publishNow ? "publish" : "schedule")}
                      disabled={isSubmitting || !content.trim() || selectedAccounts.size === 0 || (!publishNow && !scheduleDate)}
                      className="rounded-r-none bg-gradient-to-r from-violet-600 to-blue-600 font-semibold text-white"
                      id="main-submit-btn"
                    >
                      {isSubmitting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : publishNow ? (
                        <Send className="mr-2 h-4 w-4" />
                      ) : (
                        <Clock className="mr-2 h-4 w-4" />
                      )}
                      {publishNow ? "Şimdi Paylaş" : "Zamanla"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setShowActions(!showActions)}
                      className="flex items-center bg-violet-700 px-2 text-white hover:bg-violet-800"
                      id="submit-dropdown"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Dropdown */}
                  {showActions && (
                    <div className="absolute bottom-full right-0 mb-1 w-44 overflow-hidden rounded-lg border border-border bg-popover shadow-xl">
                      <button
                        type="button"
                        onClick={() => void handleSubmit("publish")}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                        id="action-publish-now"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Şimdi Paylaş
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPublishNow(false); setShowActions(false); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                        id="action-schedule"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Zamanla
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSubmit("draft")}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                        id="action-draft"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Taslak Kaydet
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="border-t border-red-500/20 bg-red-500/10 px-5 py-2 text-sm text-red-500">
                {error}
              </div>
            )}
          </div>

          {/* ==== RIGHT: Preview ==== */}
          <div className="flex w-[380px] shrink-0 flex-col bg-muted/10">
            {/* Preview header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/50 px-4 py-3">
              {/* Platform preview tabs */}
              <div className="flex items-center gap-1">
                {Array.from(selectedAccounts).map((accId) => {
                  const acc = connectedAccounts.find((a) => a.id === accId);
                  if (!acc) return null;
                  return (
                    <button
                      key={accId}
                      type="button"
                      onClick={() => setPreviewPlatform(acc.platform)}
                      className={`flex h-7 w-7 items-center justify-center rounded-md transition-all ${
                        previewPlatform === acc.platform
                          ? "bg-primary/10 ring-1 ring-primary/30"
                          : "opacity-40 hover:opacity-100"
                      }`}
                    >
                      <PlatformIcon platform={acc.platform} size={16} />
                    </button>
                  );
                })}
              </div>

              {/* Device toggle */}
              <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`flex h-6 w-6 items-center justify-center rounded-md transition-all ${
                    previewDevice === "mobile" ? "bg-background shadow-sm" : "text-muted-foreground"
                  }`}
                  id="preview-mobile"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`flex h-6 w-6 items-center justify-center rounded-md transition-all ${
                    previewDevice === "desktop" ? "bg-background shadow-sm" : "text-muted-foreground"
                  }`}
                  id="preview-desktop"
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Preview body — scrollable */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <div className={`mx-auto w-full transition-all duration-300 ${previewDevice === "mobile" ? "max-w-[300px]" : "max-w-[340px]"}`}>
                {previewAccount ? (
                  <InstagramPreview
                    username={previewAccount.username}
                    avatarUrl={previewAccount.avatarUrl}
                    content={content}
                    mediaUrl={mediaFiles[0]?.preview ?? null}
                    mediaUrls={mediaFiles.map((f) => f.preview)}
                    activeIndex={previewMediaIndex}
                    onSlideChange={setPreviewMediaIndex}
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border">
                    <p className="text-xs text-muted-foreground">Platform seçin</p>
                  </div>
                )}
              </div>
            </div>

            {/* Preview footer */}
            <div className="shrink-0 border-t border-border/50 px-4 py-2 text-center">
              <p className="text-[10px] text-muted-foreground">Önizlemeler yaklaşık gösterimdir</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
