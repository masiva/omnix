import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Users,
  FileText,
  BarChart3,
  CalendarDays,
  TrendingUp,
  Globe,
} from "lucide-react";
import { getBrandById } from "@/lib/actions/brand";

interface BrandPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { id } = await params;
  const brand = await getBrandById(id);
  return {
    title: brand ? `${brand.name} — Genel Bakış — OmniX` : "Marka — OmniX",
    description: brand
      ? `${brand.name} markasının genel bakış paneli.`
      : "Marka genel bakış.",
  };
}

export default async function BrandOverviewPage({
  params,
}: BrandPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white shadow-md"
          style={{ backgroundColor: brand.color }}
        >
          {brand.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {brand.name}
          </h1>
          <p className="text-sm text-muted-foreground">Genel Bakış</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<Globe className="h-5 w-5 text-primary" />}
          label="Bağlı Hesaplar"
          value={String(brand._count.socialAccounts)}
        />
        <KpiCard
          icon={<FileText className="h-5 w-5 text-blue-500" />}
          label="Toplam Gönderi"
          value={String(brand._count.posts)}
        />
        <KpiCard
          icon={<Users className="h-5 w-5 text-emerald-500" />}
          label="Toplam Takipçi"
          value={
            brand.socialAccounts.length > 0
              ? formatNumber(
                  brand.socialAccounts.reduce(
                    (sum, sa) => sum + sa.followerCount,
                    0
                  )
                )
              : "—"
          }
        />
        <KpiCard
          icon={<TrendingUp className="h-5 w-5 text-amber-500" />}
          label="Etkileşim"
          value="—"
          subtitle="Yakında"
        />
      </div>

      {/* Connected accounts */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Bağlı Hesaplar</h2>
        {brand.socialAccounts.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {brand.socialAccounts.map((sa) => (
              <div
                key={sa.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/20"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <Globe className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {sa.displayName ?? sa.username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {sa.platform} · {sa.username}
                  </p>
                </div>
                <div
                  className={`h-2 w-2 rounded-full ${
                    sa.isConnected ? "bg-emerald-500" : "bg-destructive"
                  }`}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-border px-6 py-10 text-center">
            <Globe className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Henüz sosyal medya hesabı bağlanmamış.
            </p>
            <a
              href={`/dashboard/brands/${brand.id}/connections`}
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Hesap Bağla →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- KPI Card ----

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtitle?: string;
}

function KpiCard({
  icon,
  label,
  value,
  subtitle,
}: KpiCardProps): React.ReactElement {
  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm font-normal">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-4xl font-extrabold tracking-tight">{value}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

// ---- Helpers ----

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
