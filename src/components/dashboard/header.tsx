"use client";

import Link from "next/link";
import { Menu, Search, Bell, LogOut, Settings, Users, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { logout } from "@/lib/actions/auth";

interface DashboardHeaderProps {
  onMenuToggle: () => void;
  userName?: string;
  userEmail?: string;
}

export function DashboardHeader({
  onMenuToggle,
  userName = "Kullanıcı",
  userEmail = "",
}: DashboardHeaderProps): React.ReactElement {
  const initials = userName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-sm">
      {/* Left */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          id="header-menu-toggle"
          aria-label="Menüyü aç"
          onClick={onMenuToggle}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/dashboard" className="flex items-center gap-2" id="header-logo-link">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70">
            <span className="text-xs font-bold text-primary-foreground">O</span>
          </div>
          <span className="hidden text-sm font-semibold sm:inline">OmniX</span>
        </Link>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        {/* Search */}
        <Button variant="ghost" size="icon" id="header-search" aria-label="Ara">
          <Search className="h-4 w-4" />
        </Button>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          id="header-notifications"
          aria-label="Bildirimler"
          className="relative"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            3
          </span>
        </Button>

        {/* Theme */}
        <ThemeToggle />

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            id="header-user-menu"
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full outline-none transition-opacity hover:opacity-80"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{userName}</p>
              {userEmail && (
                <p className="text-xs text-muted-foreground">
                  {userEmail}
                </p>
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem id="user-menu-settings">
              <Settings className="mr-2 h-4 w-4" />
              Ayarlar
            </DropdownMenuItem>
            <DropdownMenuItem id="user-menu-team">
              <Users className="mr-2 h-4 w-4" />
              Takım
            </DropdownMenuItem>
            <DropdownMenuItem id="user-menu-billing">
              <CreditCard className="mr-2 h-4 w-4" />
              Faturalama
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              id="user-menu-logout"
              variant="destructive"
              onClick={() => logout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Çıkış Yap
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
