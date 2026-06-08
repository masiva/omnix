import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandById } from "@/lib/actions/brand";
import { getSocialAccounts } from "@/lib/actions/social-account";
import { getPostsByDateRange } from "@/lib/actions/post";
import { PlannerClient } from "@/components/planner/planner-client";

export const metadata: Metadata = {
  title: "Planner — OmniX",
  description: "Sosyal medya gönderilerinizi takvim üzerinden planlayın ve yönetin.",
};

interface CalendarPageProps {
  params: Promise<{ id: string }>;
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function CalendarPage({
  params,
}: CalendarPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  // Get connected social accounts
  const accounts = await getSocialAccounts(id);
  const connectedAccounts = accounts
    .filter((a) => a.isConnected)
    .map((a) => ({
      id: a.id,
      platform: a.platform,
      username: a.username,
      displayName: a.displayName,
      avatarUrl: a.avatarUrl,
    }));

  // Get posts for current week (± 1 week buffer)
  const weekStart = getWeekStart(new Date());
  const startDate = new Date(weekStart);
  startDate.setDate(startDate.getDate() - 7);
  const endDate = new Date(weekStart);
  endDate.setDate(endDate.getDate() + 14);

  const posts = await getPostsByDateRange(
    id,
    startDate.toISOString(),
    endDate.toISOString()
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Planner</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand.name} markası için gönderi takvimi ve zamanlama planlayıcısı.
        </p>
      </div>

      <PlannerClient
        brandId={brand.id}
        brandName={brand.name}
        initialPosts={posts}
        connectedAccounts={connectedAccounts}
      />
    </div>
  );
}
