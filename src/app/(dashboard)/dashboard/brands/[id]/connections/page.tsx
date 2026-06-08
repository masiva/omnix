import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandById } from "@/lib/actions/brand";
import { getSocialAccounts } from "@/lib/actions/social-account";
import { ConnectionsClient } from "@/components/social/connections-client";

export const metadata: Metadata = {
  title: "Bağlantılar — OmniX",
  description: "Sosyal medya hesaplarını yönetin.",
};

interface ConnectionsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ConnectionsPage({
  params,
}: ConnectionsPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  const accounts = await getSocialAccounts(id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bağlantılar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand.name} markasına sosyal medya hesapları bağlayın.
        </p>
      </div>

      <ConnectionsClient
        brandId={brand.id}
        initialAccounts={accounts}
      />
    </div>
  );
}
