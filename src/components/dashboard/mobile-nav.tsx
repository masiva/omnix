"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  Inbox,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  brandId?: string;
}

interface TabItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function MobileNav({ brandId }: MobileNavProps): React.ReactElement {
  const pathname = usePathname();

  const base = brandId ? `/dashboard/brands/${brandId}` : "/dashboard";

  const tabs: TabItem[] = [
    {
      label: "Genel",
      href: base,
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      label: "Takvim",
      href: `${base}/calendar`,
      icon: <CalendarDays className="h-5 w-5" />,
    },
    {
      label: "İçerik",
      href: `${base}/posts`,
      icon: <FileText className="h-5 w-5" />,
    },
    {
      label: "Inbox",
      href: brandId ? `${base}/inbox` : "/dashboard/inbox",
      icon: <Inbox className="h-5 w-5" />,
    },
    {
      label: "Ayarlar",
      href: brandId ? `${base}/settings` : "/dashboard/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const isActive = (href: string): boolean => {
    if (href === base) return pathname === base;
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center border-t border-border bg-background md:hidden">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          id={`mobile-nav-${tab.label.toLowerCase()}`}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-1 transition-colors",
            isActive(tab.href)
              ? "text-primary"
              : "text-muted-foreground"
          )}
        >
          {tab.icon}
          <span className="text-[10px] font-medium">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
