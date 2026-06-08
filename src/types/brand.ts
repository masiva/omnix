// ============================================
// OmniX — Brand Type Definitions
// ============================================

import type { Platform } from "@/generated/prisma/client";

/** Marka listesi öğesi — getBrands() dönüşü */
export interface BrandListItem {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  color: string;
  logoUrl: string | null;
  socialAccountCount: number;
  postCount: number;
  createdAt: Date;
}

/** Marka detayı — getBrandById() dönüşü */
export interface BrandWithAccounts {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  color: string;
  logoUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  socialAccounts: BrandSocialAccount[];
  _count: {
    posts: number;
    socialAccounts: number;
  };
}

/** Brand'e bağlı sosyal hesap özeti */
export interface BrandSocialAccount {
  id: string;
  platform: Platform;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isConnected: boolean;
  followerCount: number;
}

/** Server Action sonucu */
export interface BrandActionResult {
  success: boolean;
  error: string | null;
  brand?: BrandListItem;
}
