"use client";

import { usePathname } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/header";
import { MobileNav } from "@/components/dashboard/mobile-nav";

interface DashboardShellProps {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
}

export function DashboardShell({
  children,
  userName,
  userEmail,
}: DashboardShellProps): React.ReactElement {
  const pathname = usePathname();

  // Brand workspace altındaysa ana sidebar'ı GÖSTERME
  // Brand workspace kendi sidebar'ını kullanıyor
  const isBrandWorkspace = pathname.startsWith("/dashboard/brands/");

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Header — her zaman */}
      <DashboardHeader
        onMenuToggle={() => {}}
        userName={userName}
        userEmail={userEmail}
      />

      {/* Content — brand workspace'te tam genişlik, sidebar yok */}
      <main className={`flex-1 ${isBrandWorkspace ? "" : "p-4 pb-20 md:p-6 md:pb-6"}`}>
        {children}
      </main>

      {/* Mobile bottom nav — sadece ana dashboard'da */}
      {!isBrandWorkspace && <MobileNav />}
    </div>
  );
}
