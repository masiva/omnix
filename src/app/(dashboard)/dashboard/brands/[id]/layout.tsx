import { notFound } from "next/navigation";
import { getBrandById, getBrands } from "@/lib/actions/brand";
import { BrandWorkspaceShell } from "@/components/brands/brand-workspace-shell";

interface BrandLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

export default async function BrandWorkspaceLayout({
  children,
  params,
}: BrandLayoutProps): Promise<React.ReactElement> {
  const { id } = await params;

  const [brand, allBrands] = await Promise.all([
    getBrandById(id),
    getBrands(),
  ]);

  if (!brand) {
    notFound();
  }

  // Sidebar'a gönderilecek sosyal hesaplar
  const sidebarAccounts = brand.socialAccounts.map((sa) => ({
    id: sa.id,
    platform: sa.platform,
    username: sa.username,
    avatarUrl: sa.avatarUrl ?? null,
  }));

  // Brand switcher için diğer markalar
  const switcherBrands = allBrands.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    color: b.color,
  }));

  return (
    <BrandWorkspaceShell
      brandId={brand.id}
      brandName={brand.name}
      brandColor={brand.color}
      socialAccounts={sidebarAccounts}
      allBrands={switcherBrands}
    >
      {children}
    </BrandWorkspaceShell>
  );
}
