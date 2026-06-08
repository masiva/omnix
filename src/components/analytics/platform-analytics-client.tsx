"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  TrendingUp,
  BarChart3,
  Link2,
  Heart,
  ChevronRight,
  Sparkles,
  Trophy,
  Activity,
  Flame,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Platform } from "@/generated/prisma/client";
import type { FollowerDataPoint, EngagementData, TopPostItem } from "@/lib/mock/analytics";

interface PlatformAnalyticsClientProps {
  brandId: string;
  platformSlug: string;
  platformLabel: string;
  platformColor: string;
  platformGradient: string;
  isConnected: boolean;
  username?: string;
  followerCount: number;
  followerTimeline: FollowerDataPoint[];
  engagementDistribution: EngagementData;
  topPosts: TopPostItem[];
}

export function PlatformAnalyticsClient({
  brandId,
  platformSlug,
  platformLabel,
  platformColor,
  platformGradient,
  isConnected,
  username,
  followerCount,
  followerTimeline,
  engagementDistribution,
  topPosts,
}: PlatformAnalyticsClientProps): React.ReactElement {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Format numbers helper (e.g. 1247 -> 1,247 or 1500 -> 1.5K)
  function formatValue(val: number): string {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
    return String(val);
  }

  function formatValueWithCommas(val: number): string {
    return val.toLocaleString("tr-TR");
  }

  // Hydration skeleton
  if (!isMounted) {
    return (
      <div className="space-y-6">
        <div className="h-28 w-full animate-pulse rounded-xl bg-card border border-border" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 animate-pulse rounded-xl bg-card border border-border" />
          <div className="h-64 animate-pulse rounded-xl bg-card border border-border" />
          <div className="h-64 animate-pulse rounded-xl bg-card border border-border" />
        </div>
      </div>
    );
  }

  // ---- RENDER: DISCONNECTED VIEW ----
  if (!isConnected) {
    // Generate mini mock datasets for preview cards
    const miniLineData = [
      { value: 10 }, { value: 12 }, { value: 9 }, { value: 15 },
      { value: 20 }, { value: 18 }, { value: 25 }, { value: 30 }
    ];
    const miniBarData = [
      { value: 20 }, { value: 40 }, { value: 35 }, { value: 50 },
      { value: 30 }, { value: 65 }, { value: 45 }, { value: 80 }
    ];
    const miniAreaData = [
      { value: 100 }, { value: 105 }, { value: 102 }, { value: 115 },
      { value: 120 }, { value: 125 }, { value: 135 }, { value: 145 }
    ];

    return (
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Banner Card */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-md">
          {/* Platform Color Left Strip Accent */}
          <div
            className="absolute left-0 top-0 bottom-0 w-2"
            style={{ backgroundColor: platformColor }}
          />

          <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pl-8">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                {platformLabel} Hesabınızı Bağlayın
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Kitlenizin nasıl büyüdüğünü keşfedin, en iyi performans gösteren içerikleri analiz edin, 
                gönderilerinizin etkileşim oranlarını inceleyin ve sosyal medya stratejinizi optimize edin.
              </p>
              {(platformSlug === "instagram" || platformSlug === "facebook") && (
                <p className="text-xs text-muted-foreground/70 leading-relaxed">
                  ℹ️ {platformSlug === "instagram"
                    ? "Instagram, Facebook hesabınız üzerinden bağlanır. İkisi birlikte bağlanacaktır."
                    : "Facebook ve Instagram hesaplarınız birlikte bağlanacaktır."}
                </p>
              )}
            </div>
            <a
              href={
                platformSlug === "instagram" || platformSlug === "facebook"
                  ? `/api/auth/meta?brandId=${brandId}`
                  : platformSlug === "youtube"
                    ? `/api/auth/youtube?brandId=${brandId}`
                    : platformSlug === "twitter"
                      ? `/api/auth/twitter?brandId=${brandId}`
                      : platformSlug === "tiktok"
                        ? `/api/auth/tiktok?brandId=${brandId}`
                        : `/dashboard/brands/${brandId}/connections`
              }
              >
              <Button
                size="lg"
                className="font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
                style={{
                  backgroundColor: platformColor,
                  backgroundImage: platformSlug === "instagram" ? platformGradient : undefined
                }}
                id="platform-connect-cta-btn"
              >
                <Link2 className="mr-2 h-4 w-4" />
                {(platformSlug === "instagram" || platformSlug === "facebook")
                  ? "Facebook ile Bağlan"
                  : platformSlug === "youtube"
                    ? "Google ile Bağlan"
                    : platformSlug === "twitter"
                      ? "X ile Bağlan"
                      : platformSlug === "tiktok"
                        ? "TikTok ile Bağlan"
                        : `${platformLabel} Bağla`}
              </Button>
            </a>
          </div>
        </div>

        {/* 3 Columns Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Community Growth */}
          <div className="group rounded-2xl border border-border bg-card p-6 flex flex-col justify-between h-80 transition-all duration-300 hover:border-primary/20 hover:shadow-md">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Kitlenizi Tanıyın</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Takipçi büyümesini gün gün izleyin, demografik dağılımı analiz ederek hedef kitlenizi doğru belirleyin.
              </p>
            </div>
            <div className="mt-4 h-20 w-full opacity-60 group-hover:opacity-100 transition-opacity duration-300">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={miniAreaData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={platformColor}
                    fill={`${platformColor}15`}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Card 2: Format Analysis */}
          <div className="group rounded-2xl border border-border bg-card p-6 flex flex-col justify-between h-80 transition-all duration-300 hover:border-primary/20 hover:shadow-md">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 mb-4">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Format Analizi</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Post, Reel, Story veya Video formatlarındaki etkileşim oranlarını karşılaştırarak en iyi içeriği belirleyin.
              </p>
            </div>
            <div className="mt-4 h-20 w-full opacity-60 group-hover:opacity-100 transition-opacity duration-300">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={miniBarData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <Bar
                    dataKey="value"
                    fill={platformColor}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Card 3: Competitor Tracking */}
          <div className="group rounded-2xl border border-border bg-card p-6 flex flex-col justify-between h-80 transition-all duration-300 hover:border-primary/20 hover:shadow-md">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 mb-4">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Rakipleri İzleyin</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Sektördeki rakiplerinizle performansınızı karşılaştırın, trend içerik stratejilerini erkenden yakalayın.
              </p>
            </div>
            <div className="mt-4 h-20 w-full opacity-60 group-hover:opacity-100 transition-opacity duration-300">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={miniLineData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={platformColor}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- RENDER: CONNECTED VIEW ----
  // Calculations for stats
  const postsCount = 48;
  const engagementRate = platformSlug === "tiktok" ? 8.7 : platformSlug === "linkedin" ? 5.6 : 4.2;
  const growthRate = platformSlug === "tiktok" ? "+284 bu hafta" : platformSlug === "twitter" ? "+142 bu hafta" : "+32 bu hafta";
  const isPositiveGrowth = !growthRate.includes("-");

  // Format Donut chart data
  const pieData = [
    { name: "Gönderi (Post)", value: engagementDistribution.posts, color: platformColor },
    { name: "Reel / Video", value: engagementDistribution.reels, color: "#10b981" },
    { name: "Hikaye (Story)", value: engagementDistribution.stories, color: "#f59e0b" },
  ].filter((d) => d.value > 0);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* 4 KPI Cards (Metricool layout) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Followers Card */}
        <div className="rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm font-normal">Takipçi</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground/75">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-4xl font-extrabold tracking-tight">
            {formatValueWithCommas(followerCount)}
          </p>
        </div>

        {/* Posts Card */}
        <div className="rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm font-normal">Gönderi</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground/75">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-4xl font-extrabold tracking-tight">
            {postsCount}
          </p>
        </div>

        {/* Engagement Card */}
        <div className="rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm font-normal">Etkileşim Oranı</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground/75">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-4xl font-extrabold tracking-tight text-primary">
            %{engagementRate.toFixed(1)}
          </p>
        </div>

        {/* Growth Card */}
        <div className="rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-sm font-normal">Büyüme</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground/75">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p
            className={cn(
              "mt-4 text-2xl font-bold tracking-tight leading-9",
              isPositiveGrowth ? "text-emerald-500" : "text-rose-500"
            )}
          >
            {growthRate}
          </p>
        </div>
      </div>

      {/* Main Area Chart: Followers Timeline */}
      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Takipçi Değişimi
            </h3>
            <p className="text-xs text-muted-foreground">
              Son 30 günlük takipçi artış grafiği
            </p>
          </div>
          <div className="text-sm font-medium text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" />
            Yukarı yönlü trend
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={followerTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={platformColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={platformColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                dy={10}
                tickFormatter={(str) => {
                  const parts = str.split("-");
                  if (parts.length < 3) return str;
                  const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
                  const day = parts[2];
                  const monthIdx = parseInt(parts[1], 10) - 1;
                  return `${day} ${months[monthIdx] || ""}`;
                }}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                dx={-10}
                tickFormatter={(val) => formatValue(val)}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const firstPayload = payload[0];
                    if (firstPayload) {
                      const data = firstPayload.payload as FollowerDataPoint;
                      return (
                        <div className="rounded-xl border border-border bg-card p-3 shadow-lg">
                          <p className="text-xs text-muted-foreground">{data.date}</p>
                          <p className="mt-1 text-sm font-bold text-foreground">
                            {formatValueWithCommas(data.count)} Takipçi
                          </p>
                        </div>
                      );
                    }
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke={platformColor}
                fillOpacity={1}
                fill="url(#colorFollowers)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two Column Grid: Donut + Top Posts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Format Distribution */}
        <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
          <div className="space-y-1 mb-4">
            <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" />
              Gönderi Türü Dağılımı
            </h3>
            <p className="text-xs text-muted-foreground">
              İçerik türlerinin dağılım oranları
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center min-h-[220px]">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 w-full">
              <div className="w-44 h-44 shrink-0 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `%${value}`} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text inside Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs text-muted-foreground">Formatlar</span>
                  <span className="text-base font-bold text-foreground">Oran</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="space-y-3 shrink-0">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-sm font-medium text-foreground/80">{entry.name}:</span>
                    <span className="text-sm font-semibold text-foreground">%{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Top Performing Posts */}
        <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
          <div className="space-y-1 mb-4">
            <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              En İyi Gönderiler
            </h3>
            <p className="text-xs text-muted-foreground">
              Etkileşim oranı en yüksek içerikler
            </p>
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {topPosts.map((post, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40 hover:bg-muted/50 transition-colors duration-150"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium truncate text-foreground pr-2">
                    {post.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase",
                        post.type === "REEL"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : post.type === "STORY"
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-blue-500/10 text-blue-500"
                      )}
                    >
                      {post.type}
                    </span>
                    <span>·</span>
                    <span>{post.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold shrink-0 text-foreground">
                  <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                  <span>{post.likes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
