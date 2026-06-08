"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/actions/auth";
import type { OrganizationDTO } from "@/types/organization";

// ---- Zod Schemas ----

const createOrgSchema = z.object({
  name: z
    .string()
    .min(2, "Organizasyon adı en az 2 karakter olmalıdır.")
    .max(100, "Organizasyon adı en fazla 100 karakter olabilir."),
  slug: z
    .string()
    .min(2, "Slug en az 2 karakter olmalıdır.")
    .max(50, "Slug en fazla 50 karakter olabilir.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug sadece küçük harf, rakam ve tire içerebilir."
    ),
});

// ---- Create Organization (kayıt sırasında çağrılır) ----

export async function createOrganization(
  name: string,
  userId: string
): Promise<OrganizationDTO> {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const parsed = createOrgSchema.safeParse({ name, slug });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Geçersiz organizasyon bilgileri."
    );
  }

  // Slug benzersizliği — çakışırsa sonuna sayı ekle
  let finalSlug = parsed.data.slug;
  const existing = await prisma.organization.findUnique({
    where: { slug: finalSlug },
  });
  if (existing) {
    finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
  }

  const org = await prisma.organization.create({
    data: {
      name: parsed.data.name,
      slug: finalSlug,
      members: {
        create: {
          userId,
          role: "OWNER",
        },
      },
    },
  });

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    avatarUrl: org.avatarUrl,
    plan: org.plan,
    createdAt: org.createdAt,
  };
}

// ---- Get User's Organizations ----

export async function getUserOrganizations(): Promise<OrganizationDTO[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const memberships = await prisma.membership.findMany({
    where: {
      userId: user.id,
      organization: { deletedAt: null },
    },
    include: {
      organization: true,
    },
    orderBy: {
      organization: { createdAt: "desc" },
    },
  });

  return memberships.map((m) => ({
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug,
    avatarUrl: m.organization.avatarUrl,
    plan: m.organization.plan,
    createdAt: m.organization.createdAt,
  }));
}

// ---- Get Organization by ID (with auth check) ----

export async function getOrganization(
  orgId: string
): Promise<OrganizationDTO | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  // Multi-tenant izolasyon: kullanıcı bu org'a üye mi?
  const membership = await prisma.membership.findUnique({
    where: {
      orgId_userId: { orgId, userId: user.id },
    },
    include: {
      organization: true,
    },
  });

  if (!membership || membership.organization.deletedAt) return null;

  const org = membership.organization;
  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    avatarUrl: org.avatarUrl,
    plan: org.plan,
    createdAt: org.createdAt,
  };
}

// ---- Update Organization ----

export async function updateOrganization(
  orgId: string,
  data: { name?: string; avatarUrl?: string | null }
): Promise<OrganizationDTO | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  // Yetki kontrolü: OWNER veya ADMIN olmalı
  const membership = await prisma.membership.findUnique({
    where: {
      orgId_userId: { orgId, userId: user.id },
    },
  });

  if (!membership || !["OWNER", "ADMIN"].includes(membership.role)) {
    return null;
  }

  const org = await prisma.organization.update({
    where: { id: orgId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
    },
  });

  revalidatePath("/dashboard");

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    avatarUrl: org.avatarUrl,
    plan: org.plan,
    createdAt: org.createdAt,
  };
}

// ---- Soft Delete Organization ----

export async function deleteOrganization(orgId: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  // Yetki kontrolü: sadece OWNER silebilir
  const membership = await prisma.membership.findUnique({
    where: {
      orgId_userId: { orgId, userId: user.id },
    },
  });

  if (!membership || membership.role !== "OWNER") {
    return false;
  }

  await prisma.organization.update({
    where: { id: orgId },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/dashboard");
  return true;
}
