import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getBrandById } from "@/lib/actions/brand";
import { getSocialAccounts } from "@/lib/actions/social-account";
import type { Platform } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { PlatformAnalyticsClient } from "@/components/analytics/platform-analytics-client";
import {
  generateMockFollowerData,
  generateMockEngagement,
  generateMockTopPosts,
} from "@/lib/mock/analytics";

// ---- Platform config ----

interface PlatformMeta {
  platform: Platform;
  label: string;
  color: string;
  gradient: string;
}

const PLATFORM_META: Record<string, PlatformMeta> = {
  instagram: {
    platform: "INSTAGRAM" as Platform,
    label: "Instagram",
    color: "#E4405F",
    gradient: "linear-gradient(135deg, #833AB4, #E4405F, #FCAF45)",
  },
  facebook: {
    platform: "FACEBOOK" as Platform,
    label: "Facebook",
    color: "#1877F2",
    gradient: "linear-gradient(135deg, #1877F2, #42a5f5)",
  },
  twitter: {
    platform: "TWITTER" as Platform,
    label: "X (Twitter)",
    color: "#000000",
    gradient: "linear-gradient(135deg, #14171a, #657786)",
  },
  linkedin: {
    platform: "LINKEDIN" as Platform,
    label: "LinkedIn",
    color: "#0A66C2",
    gradient: "linear-gradient(135deg, #0A66C2, #0e8ad6)",
  },
  tiktok: {
    platform: "TIKTOK" as Platform,
    label: "TikTok",
    color: "#000000",
    gradient: "linear-gradient(135deg, #010101, #00f2ea, #ff0050)",
  },
  youtube: {
    platform: "YOUTUBE" as Platform,
    label: "YouTube",
    color: "#FF0000",
    gradient: "linear-gradient(135deg, #FF0000, #cc0000)",
  },
  pinterest: {
    platform: "PINTEREST" as Platform,
    label: "Pinterest",
    color: "#E60023",
    gradient: "linear-gradient(135deg, #E60023, #bd081c)",
  },
};

// ---- Dynamic Metadata ----

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; platform: string }>;
}): Promise<Metadata> {
  const { platform } = await params;
  const meta = PLATFORM_META[platform.toLowerCase()];
  return {
    title: `${meta?.label ?? platform} Analitik — OmniX`,
  };
}

interface PlatformPageProps {
  params: Promise<{ id: string; platform: string }>;
}

export default async function PlatformAnalyticsPage({
  params,
}: PlatformPageProps): Promise<React.ReactElement> {
  const { id, platform: platformSlug } = await params;
  const slugLower = platformSlug.toLowerCase();

  const meta = PLATFORM_META[slugLower];
  if (!meta) {
    notFound();
  }

  const brand = await getBrandById(id);
  if (!brand) {
    notFound();
  }

  const accounts = await getSocialAccounts(id);
  const account = accounts.find((a) => a.platform === meta.platform && a.isConnected);

  // Generate mock data
  const baseFollowers = account?.followerCount ?? 1247;
  const followerTimeline = generateMockFollowerData(meta.platform, 30, baseFollowers);
  const engagementDistribution = generateMockEngagement(meta.platform);
  const topPosts = generateMockTopPosts(meta.platform);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header with gradient accent */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="h-2" style={{ background: meta.gradient }} />
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white shadow-sm"
                style={{ backgroundColor: meta.color }}
              >
                {meta.label.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">{meta.label}</h1>
                {account ? (
                  <p className="text-sm text-muted-foreground">
                    {account.username} · <span className="text-emerald-400 font-medium">Bağlı</span>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Bağlı değil</p>
                )}
              </div>
            </div>
            {account && (
              <Link href={`/dashboard/brands/${id}/connections`}>
                <Button variant="outline" size="sm">
                  Hesap Ayarları
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Analytics client component */}
      <PlatformAnalyticsClient
        brandId={brand.id}
        platformSlug={slugLower}
        platformLabel={meta.label}
        platformColor={meta.color}
        platformGradient={meta.gradient}
        isConnected={!!account}
        username={account?.username}
        followerCount={baseFollowers}
        followerTimeline={followerTimeline}
        engagementDistribution={engagementDistribution}
        topPosts={topPosts}
      />
    </div>
  );
}
