"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  LayoutDashboard,
  Link as LinkIcon,
  FileText,
  CalendarDays,
  BarChart3,
  Target,
  Inbox,
  Link2,
  FileBarChart,
  Megaphone,
  Settings,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { PlatformIcon } from "@/components/dashboard/platform-icon";
import { getPlatformDisplayName, type Platform } from "@/types/mock";

interface SidebarPlatform {
  platform: string;
  username: string;
}

interface SidebarBrand {
  id: string;
  name: string;
  slug: string;
  color: string;
}

interface DashboardSidebarProps {
  brandId: string;
  brandName: string;
  brandColor: string;
  platforms: SidebarPlatform[];
  allBrands: SidebarBrand[];
  currentPath: string;
}

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function DashboardSidebar({
  brandId,
  brandName,
  brandColor,
  platforms,
  currentPath,
}: DashboardSidebarProps): React.ReactElement {
  const base = `/dashboard/brands/${brandId}`;

  const mainNav: SidebarNavItem[] = [
    { label: "Genel Bakış", href: base, icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Bağlantılar", href: `${base}/connections`, icon: <LinkIcon className="h-4 w-4" /> },
  ];

  const contentNav: SidebarNavItem[] = [
    { label: "İçerikler", href: `${base}/posts`, icon: <FileText className="h-4 w-4" /> },
    { label: "Takvim", href: `${base}/calendar`, icon: <CalendarDays className="h-4 w-4" /> },
  ];

  const analyticsNav: SidebarNavItem[] = [
    { label: "Analitik", href: `${base}/analytics`, icon: <BarChart3 className="h-4 w-4" /> },
    { label: "Rakipler", href: `${base}/competitors`, icon: <Target className="h-4 w-4" /> },
  ];

  const toolsNav: SidebarNavItem[] = [
    { label: "Inbox", href: `${base}/inbox`, icon: <Inbox className="h-4 w-4" /> },
    { label: "SmartLinks", href: `${base}/smartlinks`, icon: <Link2 className="h-4 w-4" /> },
    { label: "Raporlar", href: `${base}/reports`, icon: <FileBarChart className="h-4 w-4" /> },
    { label: "Kampanyalar", href: `${base}/campaigns`, icon: <Megaphone className="h-4 w-4" /> },
  ];

  const isActive = (href: string): boolean => {
    if (href === base) return currentPath === base;
    return currentPath.startsWith(href);
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Back to Hub */}
      <div className="p-3">
        <Link
          href="/dashboard"
          id="sidebar-back-to-hub"
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Tüm Markalar
        </Link>
      </div>

      <Separator />

      {/* Brand switcher */}
      <div className="p-3">
        <button
          id="sidebar-brand-switcher"
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted"
          type="button"
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: brandColor }}
          >
            {brandName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{brandName}</p>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </div>

      <Separator />

      {/* Main nav */}
      <nav className="flex-1 space-y-1 p-3">
        <NavSection items={mainNav} currentPath={currentPath} isActive={isActive} />

        <Separator className="my-3" />

        {/* PLATFORMLAR section */}
        <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Platformlar
        </p>
        {platforms.map((p) => (
          <Link
            key={p.platform}
            href={`${base}/analytics?p=${p.platform}`}
            id={`sidebar-platform-${p.platform}`}
            className={cn(
              "flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-all duration-200 hover:bg-muted",
              currentPath.includes(`p=${p.platform}`) &&
                "border-l-2 border-primary bg-primary/10 text-primary"
            )}
          >
            <PlatformIcon platform={p.platform as Platform} className="h-4 w-4" />
            <span className="flex-1">{getPlatformDisplayName(p.platform as Platform)}</span>
            <span className="text-xs text-muted-foreground">{p.username}</span>
          </Link>
        ))}
        <Link
          href={`${base}/connections`}
          id="sidebar-add-account"
          className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
          Hesap Ekle
        </Link>

        <Separator className="my-3" />
        <NavSection items={contentNav} currentPath={currentPath} isActive={isActive} />

        <Separator className="my-3" />
        <NavSection items={analyticsNav} currentPath={currentPath} isActive={isActive} />

        <Separator className="my-3" />
        <NavSection items={toolsNav} currentPath={currentPath} isActive={isActive} />

        <Separator className="my-3" />
        <NavSection
          items={[
            {
              label: "Ayarlar",
              href: `${base}/settings`,
              icon: <Settings className="h-4 w-4" />,
            },
          ]}
          currentPath={currentPath}
          isActive={isActive}
        />
      </nav>
    </div>
  );
}

// ---- Nav Section Helper ----

interface NavSectionProps {
  items: SidebarNavItem[];
  currentPath: string;
  isActive: (href: string) => boolean;
}

function NavSection({ items, isActive }: NavSectionProps): React.ReactElement {
  return (
    <div className="space-y-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          id={`sidebar-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
          className={cn(
            "flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-all duration-200 hover:bg-muted",
            isActive(item.href)
              ? "border-l-2 border-primary bg-primary/10 font-medium text-primary"
              : "text-foreground/80"
          )}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </div>
  );
}
