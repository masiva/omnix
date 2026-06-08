// ============================================
// OmniX — Social Account Type Definitions
// ============================================

import type { Platform } from "@/generated/prisma/client";

export interface SocialAccountDTO {
  id: string;
  orgId: string;
  brandId: string;
  platform: Platform;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isConnected: boolean;
  followerCount: number;
  createdAt: Date;
}

export interface ConnectSocialAccountInput {
  brandId: string;
  platform: Platform;
  platformUserId: string;
  username: string;
  displayName?: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
}
