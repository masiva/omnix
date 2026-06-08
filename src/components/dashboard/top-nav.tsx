"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  Inbox,
  Link as LinkIcon,
  FileBarChart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TopNavProps {
  brandId: string;
}

interface TopNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  disabled?: boolean;
}

export function TopNav({ brandId }: TopNavProps): React.ReactElement {
  const pathname = usePathname();
  const base = `/dashboard/brands/${brandId}`;

  const navItems: TopNavItem[] = [
    {
      label: "Analitik",
      href: `${base}/analytics`,
      icon: BarChart3,
    },
    {
      label: "Planlayıcı",
      href: `${base}/calendar`,
      icon: CalendarDays,
    },
    {
      label: "Inbox",
      href: `${base}/inbox`,
      icon: Inbox,
      badge: 4,
    },
    {
      label: "Bağlantılar",
      href: `${base}/connections`,
      icon: LinkIcon,
    },
    {
      label: "Raporlar",
      href: `${base}/reports`,
      icon: FileBarChart,
      disabled: true,
    },
  ];

  const isActive = (href: string): boolean => {
    if (href === `${base}/analytics`) {
      return pathname.startsWith(`${base}/analytics`);
    }
    if (href === `${base}/calendar`) {
      return (
        pathname.startsWith(`${base}/calendar`) ||
        pathname.startsWith(`${base}/posts`)
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <TooltipProvider delay={200}>
      <nav
        className="flex items-center gap-1 border-b border-border bg-card/80 px-4 backdrop-blur-sm"
        id="brand-top-nav"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          if (item.disabled) {
            return (
              <Tooltip key={item.label}>
                <TooltipTrigger
                  className="relative flex h-11 cursor-not-allowed items-center justify-center px-3 opacity-40"
                  id={`top-nav-${item.label.toLowerCase()}`}
                >
                  <Icon className="h-5 w-5" />
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">
                  {item.label} <span className="text-muted-foreground">(Yakında)</span>
                </TooltipContent>
              </Tooltip>
            );
          }

          return (
            <Tooltip key={item.label}>
              <TooltipTrigger
                render={
                  <Link
                    href={item.href}
                    id={`top-nav-${item.label.toLowerCase()}`}
                    className={cn(
                      "group relative flex h-11 items-center justify-center px-3 transition-colors duration-200",
                      active
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  />
                }
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                    active && "scale-105"
                  )}
                />
                {/* Badge */}
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-0 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {item.badge}
                  </span>
                )}
                {/* Active indicator (bottom bar) */}
                {active && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-primary" />
                )}
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {item.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </TooltipProvider>
  );
}
