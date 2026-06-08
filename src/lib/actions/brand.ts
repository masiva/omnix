"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/actions/auth";
import { createBrandSchema, updateBrandSchema } from "@/lib/validations/brand";
import type {
  BrandListItem,
  BrandWithAccounts,
  BrandActionResult,
} from "@/types/brand";

// ---- Helpers ----

const BRAND_COLORS = [
  "#7c3aed", "#06b6d4", "#10b981", "#f59e0b",
  "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6",
];

function randomColor(): string {
  return BRAND_COLORS[Math.floor(Math.random() * BRAND_COLORS.length)] ?? "#7c3aed";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Kullanıcının org_id'sini getir (multi-tenant izolasyon) */
async function getUserOrgId(): Promise<{ userId: string; orgId: string } | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const membership = await prisma.membership.findFirst({
    where: {
      userId: user.id,
      organization: { deletedAt: null },
    },
    select: { orgId: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    console.error("[Brand] getUserOrgId: no membership found for user", user.id);
    return null;
  }
  return { userId: user.id, orgId: membership.orgId };
}

// ============================================
// CREATE BRAND
// ============================================

export async function createBrand(
  _prevState: BrandActionResult,
  formData: FormData
): Promise<BrandActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    console.error("[Brand] createBrand: no org context");
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  const raw = {
    name: formData.get("name"),
    color: formData.get("color") || undefined,
  };

  const parsed = createBrandSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Geçersiz marka bilgileri.",
    };
  }

  try {
    // Slug oluştur + benzersizlik kontrolü
    let slug = slugify(parsed.data.name);
    const existing = await prisma.brand.findUnique({
      where: { orgId_slug: { orgId: ctx.orgId, slug } },
    });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const brand = await prisma.brand.create({
      data: {
        orgId: ctx.orgId,
        name: parsed.data.name,
        slug,
        color: parsed.data.color ?? "#7c3aed",
      },
    });

    revalidatePath("/dashboard");

    return {
      success: true,
      error: null,
      brand: {
        id: brand.id,
        orgId: brand.orgId,
        name: brand.name,
        slug: brand.slug,
        color: brand.color,
        logoUrl: brand.logoUrl,
        socialAccountCount: 0,
        postCount: 0,
        createdAt: brand.createdAt,
      },
    };
  } catch (err) {
    console.error("[Brand] createBrand error:", err);
    return {
      success: false,
      error: "Marka oluşturulurken bir hata oluştu.",
    };
  }
}

// ============================================
// QUICK CREATE BRAND (tek tıkla)
// ============================================

export async function quickCreateBrand(): Promise<BrandActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    console.error("[Brand] quickCreateBrand: no org context");
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    // Mevcut marka sayısını al → "Yeni Marka 4" gibi isimlendirme
    const count = await prisma.brand.count({
      where: { orgId: ctx.orgId, deletedAt: null },
    });

    const name = `Yeni Marka ${count + 1}`;
    let slug = slugify(name);

    const existing = await prisma.brand.findUnique({
      where: { orgId_slug: { orgId: ctx.orgId, slug } },
    });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const brand = await prisma.brand.create({
      data: {
        orgId: ctx.orgId,
        name,
        slug,
        color: randomColor(),
      },
    });

    revalidatePath("/dashboard");

    return {
      success: true,
      error: null,
      brand: {
        id: brand.id,
        orgId: brand.orgId,
        name: brand.name,
        slug: brand.slug,
        color: brand.color,
        logoUrl: brand.logoUrl,
        socialAccountCount: 0,
        postCount: 0,
        createdAt: brand.createdAt,
      },
    };
  } catch {
    return {
      success: false,
      error: "Marka oluşturulurken bir hata oluştu.",
    };
  }
}

// ============================================
// GET BRANDS (kullanıcının org'undakiler)
// ============================================

export async function getBrands(): Promise<BrandListItem[]> {
  const ctx = await getUserOrgId();
  if (!ctx) return [];

  try {
    const brands = await prisma.brand.findMany({
      where: {
        orgId: ctx.orgId,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            socialAccounts: { where: { deletedAt: null } },
            posts: { where: { deletedAt: null } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return brands.map((b) => ({
      id: b.id,
      orgId: b.orgId,
      name: b.name,
      slug: b.slug,
      color: b.color,
      logoUrl: b.logoUrl,
      socialAccountCount: b._count.socialAccounts,
      postCount: b._count.posts,
      createdAt: b.createdAt,
    }));
  } catch {
    return [];
  }
}

// ============================================
// GET BRAND BY ID (org_id kontrolü!)
// ============================================

export async function getBrandById(
  brandId: string
): Promise<BrandWithAccounts | null> {
  const ctx = await getUserOrgId();
  if (!ctx) return null;

  try {
    const brand = await prisma.brand.findFirst({
      where: {
        id: brandId,
        orgId: ctx.orgId, // Multi-tenant izolasyon
        deletedAt: null,
      },
      include: {
        socialAccounts: {
          where: { deletedAt: null },
          select: {
            id: true,
            platform: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            isConnected: true,
            followerCount: true,
          },
          orderBy: { createdAt: "asc" },
        },
        _count: {
          select: {
            posts: { where: { deletedAt: null } },
            socialAccounts: { where: { deletedAt: null } },
          },
        },
      },
    });

    if (!brand) return null;

    return {
      id: brand.id,
      orgId: brand.orgId,
      name: brand.name,
      slug: brand.slug,
      color: brand.color,
      logoUrl: brand.logoUrl,
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt,
      socialAccounts: brand.socialAccounts,
      _count: brand._count,
    };
  } catch {
    return null;
  }
}

// ============================================
// UPDATE BRAND
// ============================================

export async function updateBrand(
  brandId: string,
  _prevState: BrandActionResult,
  formData: FormData
): Promise<BrandActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  const raw = {
    name: formData.get("name") || undefined,
    color: formData.get("color") || undefined,
    logoUrl: formData.get("logoUrl") || undefined,
  };

  const parsed = updateBrandSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Geçersiz marka bilgileri.",
    };
  }

  try {
    // Org kontrolü: başkasının markasına erişim engeli
    const existing = await prisma.brand.findFirst({
      where: {
        id: brandId,
        orgId: ctx.orgId,
        deletedAt: null,
      },
    });

    if (!existing) {
      return { success: false, error: "Marka bulunamadı." };
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) {
      updateData["name"] = parsed.data.name;
      // Slug da güncellenmeli
      updateData["slug"] = slugify(parsed.data.name);
    }
    if (parsed.data.color !== undefined) {
      updateData["color"] = parsed.data.color;
    }
    if (parsed.data.logoUrl !== undefined) {
      updateData["logoUrl"] = parsed.data.logoUrl;
    }

    const brand = await prisma.brand.update({
      where: { id: brandId },
      data: updateData,
    });

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/brands/${brandId}`);

    return {
      success: true,
      error: null,
      brand: {
        id: brand.id,
        orgId: brand.orgId,
        name: brand.name,
        slug: brand.slug,
        color: brand.color,
        logoUrl: brand.logoUrl,
        socialAccountCount: 0,
        postCount: 0,
        createdAt: brand.createdAt,
      },
    };
  } catch {
    return {
      success: false,
      error: "Marka güncellenirken bir hata oluştu.",
    };
  }
}

// ============================================
// DELETE BRAND (soft delete)
// ============================================

export async function deleteBrand(brandId: string): Promise<BrandActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    // Org kontrolü
    const existing = await prisma.brand.findFirst({
      where: {
        id: brandId,
        orgId: ctx.orgId,
        deletedAt: null,
      },
    });

    if (!existing) {
      return { success: false, error: "Marka bulunamadı." };
    }

    await prisma.brand.update({
      where: { id: brandId },
      data: { deletedAt: new Date() },
    });

    revalidatePath("/dashboard");

    return { success: true, error: null };
  } catch {
    return {
      success: false,
      error: "Marka silinirken bir hata oluştu.",
    };
  }
}
