// ============================================
// OmniX — Post Type Definitions
// ============================================

import type { Platform, PostStatus } from "@/generated/prisma/client";

export interface PostDTO {
  id: string;
  orgId: string;
  brandId: string;
  socialAccountId: string | null;
  authorId: string;
  platform: Platform | null;
  status: PostStatus;
  content: string | null;
  mediaUrls: string[];
  scheduledAt: Date | null;
  publishedAt: Date | null;
  createdAt: Date;
}

export interface CreatePostInput {
  brandId: string;
  socialAccountId?: string;
  platform?: Platform;
  content?: string;
  mediaUrls?: string[];
  scheduledAt?: Date;
}

export interface UpdatePostInput {
  content?: string;
  mediaUrls?: string[];
  scheduledAt?: Date | null;
  status?: PostStatus;
}
