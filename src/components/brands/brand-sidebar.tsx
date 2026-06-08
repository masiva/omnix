"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  LayoutDashboard,
  CalendarDays,
  FileText,
  Settings,
  Plus,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { PlatformIcon } from "@/components/shared/platform-icons";

// ---- Platform config (5 ana platform) ----

type PlatformKey =
  | "INSTAGRAM"
  | "FACEBOOK"
  | "TWITTER"
  | "LINKEDIN"
  | "TIKTOK"
  | "YOUTUBE"
  | "PINTEREST";

const SIDEBAR_PLATFORMS: PlatformKey[] = [
  "INSTAGRAM",
  "FACEBOOK",
  "TWITTER",
  "LINKEDIN",
  "TIKTOK",
  "YOUTUBE",
];

const PLATFORM_DISPLAY: Record<PlatformKey, string> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  TWITTER: "X (Twitter)",
  LINKEDIN: "LinkedIn",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  PINTEREST: "Pinterest",
};

const PLATFORM_COLORS: Record<PlatformKey, string> = {
  INSTAGRAM: "#E4405F",
  FACEBOOK: "#1877F2",
  TWITTER: "#000000",
  LINKEDIN: "#0A66C2",
  TIKTOK: "#00f2ea",
  YOUTUBE: "#FF0000",
  PINTEREST: "#E60023",
};

// ---- Types ----

interface BrandSidebarAccount {
  id: string;
  platform: string;
  username: string;
  avatarUrl: string | null;
}

interface SwitcherBrand {
  id: string;
  name: string;
  slug: string;
  color: string;
}

interface BrandSidebarProps {
  brandId: string;
  brandName: string;
  brandColor: string;
  socialAccounts: BrandSidebarAccount[];
  allBrands: SwitcherBrand[];
}

// ---- Component ----

export function BrandSidebar({
  brandId,
  brandName,
  brandColor,
  socialAccounts,
  allBrands,
}: BrandSidebarProps): React.ReactElement {
  const pathname = usePathname();
  const router = useRouter();
  const base = `/dashboard/brands/${brandId}`;

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    }
    if (switcherOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [switcherOpen]);

  const isActive = (href: string): boolean => {
    if (href === base) return pathname === base;
    return pathname.startsWith(href);
  };

  // Get the subpath after /brands/[id] to keep the same page when switching
  const subpath = pathname.replace(`/dashboard/brands/${brandId}`, "") || "";

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Back to Hub */}
      <div className="px-3 pt-3 pb-2">
        <Link
          href="/dashboard"
          id="brand-sidebar-back"
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Tüm Markalar
        </Link>
      </div>

      <Separator />

      {/* Brand header + switcher dropdown */}
      <div className="relative px-3 py-2" ref={switcherRef}>
        <button
          id="brand-sidebar-switcher"
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-muted",
            switcherOpen && "bg-muted"
          )}
          onClick={() => setSwitcherOpen(!switcherOpen)}
        >
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
            style={{ backgroundColor: brandColor }}
          >
            {brandName.charAt(0).toUpperCase()}
          </div>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold">{brandName}</p>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
              switcherOpen && "rotate-180"
            )}
          />
        </button>

        {/* Dropdown */}
        {switcherOpen && (
          <div className="absolute left-2 right-2 top-full z-50 mt-1 overflow-hidden rounded-lg border border-border bg-popover shadow-lg animate-in fade-in slide-in-from-top-1 duration-150">
            {/* Brand list */}
            <div className="max-h-[260px] overflow-y-auto p-1">
              {allBrands.map((b) => {
                const isCurrent = b.id === brandId;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors",
                      isCurrent
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-foreground/80 hover:bg-accent"
                    )}
                    onClick={() => {
                      if (!isCurrent) {
                        router.push(`/dashboard/brands/${b.id}${subpath}`);
                      }
                      setSwitcherOpen(false);
                    }}
                  >
                    <div
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
                      style={{ backgroundColor: b.color }}
                    >
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="flex-1 truncate">{b.name}</span>
                    {isCurrent && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>

            <Separator />

            {/* Actions */}
            <div className="p-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                onClick={() => setSwitcherOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Tüm Markalar
              </Link>
              <Link
                href="/dashboard?new=true"
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                onClick={() => setSwitcherOpen(false)}
              >
                <Plus className="h-4 w-4" />
                Yeni Marka Oluştur
              </Link>
            </div>
          </div>
        )}
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2">
        {/* Özet (Summary) — en üstte */}
        <Link
          href={base}
          id="brand-sidebar-ozet"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-muted",
            isActive(base) && pathname === base
              ? "border-l-2 border-primary bg-primary/10 text-primary"
              : "text-foreground/80"
          )}
        >
          <LayoutDashboard className="h-4 w-4" />
          Özet
        </Link>

        {/* PLATFORMLAR — sadece ana platformlar */}
        <Link
          href={`${base}/connections`}
          className={cn(
            "mt-3 mb-1 px-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer group",
            pathname.startsWith(`${base}/connections`)
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span>Platformlar</span>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px]">→</span>
        </Link>
        {SIDEBAR_PLATFORMS.map((key) => {
          const account = socialAccounts.find((sa) => sa.platform === key);
          const displayName = PLATFORM_DISPLAY[key];
          const dotColor = PLATFORM_COLORS[key];
          const isConnected = !!account;
          const platformHref = `${base}/analytics/${key.toLowerCase()}`;
          const active = pathname.startsWith(platformHref);

          return (
            <Link
              key={key}
              href={platformHref}
              id={`brand-sidebar-platform-${key.toLowerCase()}`}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-muted",
                active
                  ? "border-l-2 border-primary bg-primary/10 text-primary"
                  : isConnected
                    ? "text-foreground/80"
                    : "opacity-35 hover:opacity-55"
              )}
            >
              {isConnected && account?.avatarUrl ? (
                <img
                  src={account.avatarUrl}
                  alt={account.username}
                  className="h-4 w-4 shrink-0 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <PlatformIcon
                  platform={key}
                  size={16}
                  className={cn("shrink-0", !isConnected && "opacity-50 grayscale")}
                />
              )}
              <span className="flex-1 text-sm font-medium">{displayName}</span>
              {isConnected && account ? (
                <span className="text-xs text-muted-foreground">{account.username}</span>
              ) : (key === "INSTAGRAM" || key === "FACEBOOK") ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/api/auth/meta?brandId=${brandId}`;
                  }}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  Bağla
                </button>
              ) : key === "YOUTUBE" ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/api/auth/youtube?brandId=${brandId}`;
                  }}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  Bağla
                </button>
              ) : key === "TWITTER" ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/api/auth/twitter?brandId=${brandId}`;
                  }}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  Bağla
                </button>
              ) : key === "TIKTOK" ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/api/auth/tiktok?brandId=${brandId}`;
                  }}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  Bağla
                </button>
              ) : (
                <span className="text-xs text-muted-foreground">+</span>
              )}
            </Link>
          );
        })}
        <Link
          href={`${base}/connections`}
          id="brand-sidebar-add-account"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Plus className="h-3 w-3" />
          Hesap Ekle
        </Link>

        <Separator className="my-2" />

        {/* Planner */}
        <Link
          href={`${base}/calendar`}
          id="brand-sidebar-planner"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-muted",
            isActive(`${base}/calendar`)
              ? "border-l-2 border-primary bg-primary/10 text-primary"
              : "text-foreground/80"
          )}
        >
          <CalendarDays className="h-4 w-4" />
          Planner
        </Link>

        {/* İçerikler */}
        <Link
          href={`${base}/posts`}
          id="brand-sidebar-icerikler"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-muted",
            isActive(`${base}/posts`)
              ? "border-l-2 border-primary bg-primary/10 text-primary"
              : "text-foreground/80"
          )}
        >
          <FileText className="h-4 w-4" />
          İçerikler
        </Link>

        <Separator className="my-2" />

        {/* Ayarlar */}
        <Link
          href={`${base}/settings`}
          id="brand-sidebar-ayarlar"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-muted",
            isActive(`${base}/settings`)
              ? "border-l-2 border-primary bg-primary/10 text-primary"
              : "text-foreground/80"
          )}
        >
          <Settings className="h-4 w-4" />
          Ayarlar
        </Link>
      </nav>
    </div>
  );
}
