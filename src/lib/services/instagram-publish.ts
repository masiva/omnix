import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";

const GRAPH_API = "https://graph.facebook.com/v22.0";

interface PublishResult {
  success: boolean;
  platformPostId?: string;
  error?: string;
}

/**
 * Publish a single image post to Instagram.
 * Steps:
 * 1. Create media container (POST /{ig-user-id}/media)
 * 2. Publish container (POST /{ig-user-id}/media_publish)
 */
export async function publishToInstagram(
  postId: string,
  socialAccountId: string,
  content: string,
  mediaUrls: string[]
): Promise<PublishResult> {
  try {
    // 1. Get social account + decrypt token
    const account = await prisma.socialAccount.findFirst({
      where: { id: socialAccountId, platform: "INSTAGRAM", isConnected: true, deletedAt: null },
      select: { platformUserId: true, accessToken: true, username: true },
    });

    if (!account || !account.accessToken) {
      return { success: false, error: "Instagram hesabı bulunamadı veya token yok" };
    }

    const accessToken = decryptToken(account.accessToken);
    const igUserId = account.platformUserId;

    console.log(`[Instagram Publish] Starting for @${account.username} (${igUserId}), post: ${postId}`);

    // Update post status to PUBLISHING
    await prisma.post.update({
      where: { id: postId },
      data: { status: "PUBLISHING" },
    });

    let creationId: string;

    if (mediaUrls.length === 0) {
      return { success: false, error: "Instagram paylaşımı için en az bir medya gerekli" };
    }

    if (mediaUrls.length === 1) {
      // Single image/video post
      const mediaUrl = mediaUrls[0]!;
      const isVideo = mediaUrl.endsWith(".mp4");

      const containerRes = await fetch(`${GRAPH_API}/${igUserId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isVideo
            ? { video_url: mediaUrl, media_type: "VIDEO" }
            : { image_url: mediaUrl }),
          caption: content,
          access_token: accessToken,
        }),
      });

      const containerData = (await containerRes.json()) as { id?: string; error?: { message: string } };
      console.log("[Instagram Publish] Container response:", JSON.stringify(containerData));

      if (containerData.error) {
        throw new Error(containerData.error.message);
      }

      creationId = containerData.id!;
    } else {
      // Carousel post — create children containers first
      const childIds: string[] = [];

      for (let idx = 0; idx < mediaUrls.length; idx++) {
        const mediaUrl = mediaUrls[idx]!;
        const isVideo = mediaUrl.endsWith(".mp4");

        console.log(`[Instagram Publish] Creating carousel child ${idx + 1}/${mediaUrls.length}: ${mediaUrl.slice(-40)}`);

        const childBody = {
          ...(isVideo
            ? { video_url: mediaUrl, media_type: "VIDEO" }
            : { image_url: mediaUrl }),
          is_carousel_item: true,
          access_token: accessToken,
        };

        const childRes = await fetch(`${GRAPH_API}/${igUserId}/media`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(childBody),
        });

        const childData = (await childRes.json()) as { id?: string; error?: { message: string; code?: number; error_subcode?: number } };
        console.log(`[Instagram Publish] Child ${idx + 1} response:`, JSON.stringify(childData));

        if (childData.error) {
          throw new Error(`Carousel item ${idx + 1} error: ${childData.error.message} (code: ${childData.error.code ?? "?"})`);
        }
        childIds.push(childData.id!);
      }

      console.log(`[Instagram Publish] All children created: [${childIds.join(", ")}]`);

      // Create carousel container — children MUST be an array, not comma-separated string
      const carouselBody = {
        media_type: "CAROUSEL",
        caption: content,
        children: childIds,
        access_token: accessToken,
      };

      console.log(`[Instagram Publish] Creating carousel container with ${childIds.length} children`);

      const carouselRes = await fetch(`${GRAPH_API}/${igUserId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(carouselBody),
      });

      const carouselData = (await carouselRes.json()) as { id?: string; error?: { message: string } };
      console.log("[Instagram Publish] Carousel container response:", JSON.stringify(carouselData));

      if (carouselData.error) {
        throw new Error(carouselData.error.message);
      }

      creationId = carouselData.id!;
    }

    // 2. Publish the container
    // For videos, wait a bit for processing
    if (mediaUrls.some((url) => url.endsWith(".mp4"))) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    const publishRes = await fetch(`${GRAPH_API}/${igUserId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: creationId,
        access_token: accessToken,
      }),
    });

    const publishData = (await publishRes.json()) as { id?: string; error?: { message: string } };
    console.log("[Instagram Publish] Publish response:", JSON.stringify(publishData));

    if (publishData.error) {
      throw new Error(publishData.error.message);
    }

    // 3. Update post in DB
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        platformPostId: publishData.id,
      },
    });

    console.log(`[Instagram Publish] ✅ Published: ${publishData.id}`);
    return { success: true, platformPostId: publishData.id };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error";
    console.error(`[Instagram Publish] ❌ Error:`, err);

    // Update post status to FAILED
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: "FAILED",
        errorMessage: errorMsg,
      },
    }).catch(() => {});

    return { success: false, error: errorMsg };
  }
}
