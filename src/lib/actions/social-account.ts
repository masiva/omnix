"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/actions/auth";
import type { Platform } from "@/generated/prisma/client";

// ---- Types ----

export interface SocialAccountItem {
  id: string;
  platform: Platform;
  platformUserId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isConnected: boolean;
  followerCount: number;
  createdAt: Date;
}

export interface SocialAccountActionResult {
  success: boolean;
  error: string | null;
}

// ---- Helper ----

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
    console.error("[SocialAccount] getUserOrgId: no membership for user", user.id);
    return null;
  }
  return { userId: user.id, orgId: membership.orgId };
}

// ---- GET SOCIAL ACCOUNTS ----

export async function getSocialAccounts(brandId: string): Promise<SocialAccountItem[]> {
  const ctx = await getUserOrgId();
  if (!ctx) return [];

  try {
    const accounts = await prisma.socialAccount.findMany({
      where: {
        brandId,
        orgId: ctx.orgId,
        deletedAt: null,
      },
      select: {
        id: true,
        platform: true,
        platformUserId: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        isConnected: true,
        followerCount: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return accounts;
  } catch (err) {
    console.error("[SocialAccount] getSocialAccounts error:", err);
    return [];
  }
}

// ---- CONNECT SOCIAL ACCOUNT (Mock) ----

export async function connectSocialAccount(
  brandId: string,
  platform: Platform,
  mockUsername: string
): Promise<SocialAccountActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  if (!mockUsername || mockUsername.trim().length < 2) {
    return { success: false, error: "Kullanıcı adı en az 2 karakter olmalı." };
  }

  try {
    // Brand org kontrolü
    const brand = await prisma.brand.findFirst({
      where: { id: brandId, orgId: ctx.orgId, deletedAt: null },
      select: { id: true },
    });

    if (!brand) {
      return { success: false, error: "Marka bulunamadı." };
    }

    // Aynı platform+brand zaten bağlı mı?
    const existing = await prisma.socialAccount.findFirst({
      where: {
        brandId,
        platform,
        deletedAt: null,
      },
    });

    if (existing) {
      return { success: false, error: `Bu markada zaten bir ${platform} hesabı bağlı.` };
    }

    // Mock hesap oluştur
    const username = mockUsername.trim().startsWith("@")
      ? mockUsername.trim()
      : `@${mockUsername.trim()}`;

    await prisma.socialAccount.create({
      data: {
        orgId: ctx.orgId,
        brandId,
        platform,
        platformUserId: `mock_${platform.toLowerCase()}_${Date.now()}`,
        username,
        displayName: username.replace("@", ""),
        isConnected: true,
        followerCount: Math.floor(Math.random() * 10000) + 100,
      },
    });

    revalidatePath(`/dashboard/brands/${brandId}`);
    revalidatePath(`/dashboard/brands/${brandId}/connections`);

    console.log(`[SocialAccount] Connected mock ${platform} account "${username}" to brand ${brandId}`);

    return { success: true, error: null };
  } catch (err) {
    console.error("[SocialAccount] connectSocialAccount error:", err);
    return { success: false, error: "Hesap bağlanırken bir hata oluştu." };
  }
}

// ---- DISCONNECT SOCIAL ACCOUNT ----

export async function disconnectSocialAccount(
  accountId: string
): Promise<SocialAccountActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const account = await prisma.socialAccount.findFirst({
      where: {
        id: accountId,
        orgId: ctx.orgId,
        deletedAt: null,
      },
      select: { id: true, brandId: true, platform: true, username: true },
    });

    if (!account) {
      return { success: false, error: "Hesap bulunamadı." };
    }

    // Soft delete
    await prisma.socialAccount.update({
      where: { id: accountId },
      data: { deletedAt: new Date(), isConnected: false },
    });

    revalidatePath(`/dashboard/brands/${account.brandId}`);
    revalidatePath(`/dashboard/brands/${account.brandId}/connections`);

    console.log(`[SocialAccount] Disconnected ${account.platform} "${account.username}"`);

    return { success: true, error: null };
  } catch (err) {
    console.error("[SocialAccount] disconnectSocialAccount error:", err);
    return { success: false, error: "Hesap kaldırılırken bir hata oluştu." };
  }
}
