"use client";

import { useState } from "react";
import { BrandSidebar } from "@/components/brands/brand-sidebar";
import { TopNav } from "@/components/dashboard/top-nav";

interface SwitcherBrand {
  id: string;
  name: string;
  slug: string;
  color: string;
}

interface SidebarAccount {
  id: string;
  platform: string;
  username: string;
  avatarUrl: string | null;
}

interface BrandWorkspaceShellProps {
  children: React.ReactNode;
  brandId: string;
  brandName: string;
  brandColor: string;
  socialAccounts: SidebarAccount[];
  allBrands: SwitcherBrand[];
}

export function BrandWorkspaceShell({
  children,
  brandId,
  brandName,
  brandColor,
  socialAccounts,
  allBrands,
}: BrandWorkspaceShellProps): React.ReactElement {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      {/* Top Navigation Bar */}
      <TopNav brandId={brandId} />

      <div className="relative flex flex-1">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSidebarOpen(false);
            }}
            role="button"
            tabIndex={0}
            aria-label="Menüyü kapat"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-56 transform border-r border-border bg-card transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <BrandSidebar
            brandId={brandId}
            brandName={brandName}
            brandColor={brandColor}
            socialAccounts={socialAccounts}
            allBrands={allBrands}
          />
        </aside>

        {/* Content */}
        <div className="flex-1">
          {/* Mobile sidebar toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="fixed bottom-20 left-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg md:hidden"
            aria-label="Menüyü aç"
          >
            ☰
          </button>

          <div className="p-4 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
