import type { Metadata } from "next";
import { Users, FileText, CalendarDays, BarChart3 } from "lucide-react";
import { getBrands } from "@/lib/actions/brand";
import { getCurrentUser } from "@/lib/actions/auth";
import { BrandHubClient } from "@/components/brands/brand-hub-client";

export const metadata: Metadata = {
  title: "Brand Hub — OmniX",
  description: "Tüm markalarınızı tek panelden yönetin.",
};

export default async function BrandHubPage(): Promise<React.ReactElement> {
  const [brands, user] = await Promise.all([getBrands(), getCurrentUser()]);
  const userName = user?.name ?? "Kullanıcı";

  // Aggregate stats from brands
  const totalAccounts = brands.reduce((sum, b) => sum + b.socialAccountCount, 0);
  const totalPosts = brands.reduce((sum, b) => sum + b.postCount, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Brand Hub (client interactive) */}
      <BrandHubClient brands={brands} userName={userName} />

      {/* Summary stats (server rendered) */}
      {brands.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">📊 Genel Özet</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Users className="h-5 w-5 text-primary" />}
              label="Toplam Marka"
              value={String(brands.length)}
            />
            <StatCard
              icon={<BarChart3 className="h-5 w-5 text-emerald-500" />}
              label="Bağlı Hesaplar"
              value={String(totalAccounts)}
            />
            <StatCard
              icon={<FileText className="h-5 w-5 text-blue-500" />}
              label="Toplam Gönderi"
              value={String(totalPosts)}
            />
            <StatCard
              icon={<CalendarDays className="h-5 w-5 text-amber-500" />}
              label="Zamanlanmış"
              value="—"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Stat Card ----

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps): React.ReactElement {
  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm font-normal">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-4xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}
