"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/actions/auth";
import type { PostStatus, Platform } from "@/generated/prisma/client";

// ---- Types ----

export interface PostItem {
  id: string;
  content: string | null;
  mediaUrls: string[];
  postType: string;
  status: PostStatus;
  platform: Platform | null;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  createdAt: Date;
  socialAccount: { id: string; username: string; platform: Platform } | null;
}

export interface PostActionResult {
  success: boolean;
  error: string | null;
  postIds?: string[];
}

// ---- Helper ----

async function getUserOrgId(): Promise<{ userId: string; orgId: string } | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const membership = await prisma.membership.findFirst({
    where: { userId: user.id, organization: { deletedAt: null } },
    select: { orgId: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    console.error("[Post] getUserOrgId: no membership for user", user.id);
    return null;
  }
  return { userId: user.id, orgId: membership.orgId };
}

// ---- GET POSTS ----

export async function getPosts(
  brandId: string,
  statusFilter?: PostStatus | "ALL"
): Promise<PostItem[]> {
  const ctx = await getUserOrgId();
  if (!ctx) return [];

  try {
    const where: Record<string, unknown> = {
      brandId,
      orgId: ctx.orgId,
      deletedAt: null,
    };

    if (statusFilter && statusFilter !== "ALL") {
      where.status = statusFilter;
    }

    const posts = await prisma.post.findMany({
      where,
      select: {
        id: true,
        content: true,
        mediaUrls: true,
        postType: true,
        status: true,
        platform: true,
        scheduledAt: true,
        publishedAt: true,
        createdAt: true,
        socialAccount: {
          select: { id: true, username: true, platform: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return posts;
  } catch (err) {
    console.error("[Post] getPosts error:", err);
    return [];
  }
}

// ---- CREATE POST ----
// Multi-platform: bir post per platform (each linked to socialAccount)

export async function createPost(
  brandId: string,
  content: string,
  platformAccountIds: string[],
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED",
  scheduledAt?: string | null,
  mediaUrls?: string[],
  postType?: string
): Promise<PostActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  if (!content || content.trim().length === 0) {
    return { success: false, error: "İçerik boş olamaz." };
  }

  try {
    // Brand kontrol
    const brand = await prisma.brand.findFirst({
      where: { id: brandId, orgId: ctx.orgId, deletedAt: null },
      select: { id: true },
    });

    if (!brand) {
      return { success: false, error: "Marka bulunamadı." };
    }

    const trimmed = content.trim();
    const parsedSchedule = scheduledAt ? new Date(scheduledAt) : null;
    const media = mediaUrls ?? [];
    const type = postType ?? "POST";
    const createdIds: string[] = [];

    if (platformAccountIds.length === 0) {
      // Platform seçilmediyse genel taslak
      const post = await prisma.post.create({
        data: {
          orgId: ctx.orgId,
          brandId,
          authorId: ctx.userId,
          content: trimmed,
          mediaUrls: media,
          postType: type,
          status,
          scheduledAt: status === "SCHEDULED" ? parsedSchedule : null,
          publishedAt: status === "PUBLISHED" ? new Date() : null,
        },
      });
      createdIds.push(post.id);
    } else {
      // Her platform için ayrı post
      for (const saId of platformAccountIds) {
        const sa = await prisma.socialAccount.findFirst({
          where: { id: saId, orgId: ctx.orgId, deletedAt: null },
          select: { id: true, platform: true },
        });

        if (sa) {
          const post = await prisma.post.create({
            data: {
              orgId: ctx.orgId,
              brandId,
              socialAccountId: sa.id,
              authorId: ctx.userId,
              platform: sa.platform,
              content: trimmed,
              mediaUrls: media,
              postType: type,
              status,
              scheduledAt: status === "SCHEDULED" ? parsedSchedule : null,
              publishedAt: status === "PUBLISHED" ? new Date() : null,
            },
          });
          createdIds.push(post.id);
        }
      }
    }

    revalidatePath(`/dashboard/brands/${brandId}/posts`);
    revalidatePath(`/dashboard/brands/${brandId}/calendar`);
    revalidatePath(`/dashboard/brands/${brandId}`);

    console.log(`[Post] Created post(s) for brand ${brandId}, status=${status}, platforms=${platformAccountIds.length}, ids=${createdIds.join(",")}`);

    return { success: true, error: null, postIds: createdIds };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[Post] createPost error:", msg, err);
    return { success: false, error: `Gönderi oluşturulurken hata oluştu: ${msg}` };
  }
}

// ---- UPDATE POST ----

export async function updatePost(
  postId: string,
  data: { content?: string; status?: PostStatus; scheduledAt?: string | null }
): Promise<PostActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const post = await prisma.post.findFirst({
      where: { id: postId, orgId: ctx.orgId, deletedAt: null },
      select: { id: true, brandId: true },
    });

    if (!post) {
      return { success: false, error: "Gönderi bulunamadı." };
    }

    const updateData: Record<string, unknown> = {};
    if (data.content !== undefined) updateData.content = data.content.trim();
    if (data.status !== undefined) {
      updateData.status = data.status;
      if (data.status === "PUBLISHED") updateData.publishedAt = new Date();
    }
    if (data.scheduledAt !== undefined) {
      updateData.scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
    }

    await prisma.post.update({
      where: { id: postId },
      data: updateData,
    });

    revalidatePath(`/dashboard/brands/${post.brandId}/posts`);

    return { success: true, error: null };
  } catch (err) {
    console.error("[Post] updatePost error:", err);
    return { success: false, error: "Gönderi güncellenirken hata oluştu." };
  }
}

// ---- DELETE POST ----

export async function deletePost(postId: string): Promise<PostActionResult> {
  const ctx = await getUserOrgId();
  if (!ctx) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const post = await prisma.post.findFirst({
      where: { id: postId, orgId: ctx.orgId, deletedAt: null },
      select: { id: true, brandId: true },
    });

    if (!post) {
      return { success: false, error: "Gönderi bulunamadı." };
    }

    await prisma.post.update({
      where: { id: postId },
      data: { deletedAt: new Date() },
    });

    revalidatePath(`/dashboard/brands/${post.brandId}/posts`);
    revalidatePath(`/dashboard/brands/${post.brandId}`);

    return { success: true, error: null };
  } catch (err) {
    console.error("[Post] deletePost error:", err);
    return { success: false, error: "Gönderi silinirken hata oluştu." };
  }
}

// ---- GET POSTS BY DATE RANGE ----

export async function getPostsByDateRange(
  brandId: string,
  startDateStr: string,
  endDateStr: string
): Promise<PostItem[]> {
  const ctx = await getUserOrgId();
  if (!ctx) return [];

  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  try {
    const posts = await prisma.post.findMany({
      where: {
        brandId,
        orgId: ctx.orgId,
        deletedAt: null,
        OR: [
          {
            status: "SCHEDULED",
            scheduledAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          {
            status: "PUBLISHED",
            publishedAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          {
            status: "DRAFT",
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
        ],
      },
      select: {
        id: true,
        content: true,
        mediaUrls: true,
        postType: true,
        status: true,
        platform: true,
        scheduledAt: true,
        publishedAt: true,
        createdAt: true,
        socialAccount: {
          select: { id: true, username: true, platform: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return posts;
  } catch (err) {
    console.error("[Post] getPostsByDateRange error:", err);
    return [];
  }
}

