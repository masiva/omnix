import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandById } from "@/lib/actions/brand";
import { InboxLayout } from "@/components/inbox/inbox-layout";

export const metadata: Metadata = {
  title: "Birleşik Mesaj Kutusu (Inbox) — OmniX",
  description: "Tüm sosyal medya kanallarınızdan gelen mesaj ve yorumları tek bir yerden yönetin.",
};

interface InboxPageProps {
  params: Promise<{ id: string }>;
}

export default async function InboxPage({
  params,
}: InboxPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Gelen Kutusu (Inbox)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand.name} markasına gelen tüm mesajlar, yorumlar ve mentionlar.
        </p>
      </div>

      <InboxLayout brandId={brand.id} />
    </div>
  );
}
