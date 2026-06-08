import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrandById } from "@/lib/actions/brand";
import { BrandSettingsForm } from "@/components/brands/brand-settings-form";

export const metadata: Metadata = {
  title: "Marka Ayarları — OmniX",
  description: "Marka bilgilerini düzenleyin.",
};

interface BrandSettingsPageProps {
  params: Promise<{ id: string }>;
}

export default async function BrandSettingsPage({
  params,
}: BrandSettingsPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ayarlar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand.name} markasının ayarlarını yönetin.
        </p>
      </div>

      <BrandSettingsForm
        brandId={brand.id}
        brandName={brand.name}
        brandColor={brand.color}
        brandSlug={brand.slug}
      />
    </div>
  );
}
