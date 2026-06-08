import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";

const GRAPH_API = "https://graph.facebook.com/v22.0";

interface PublishResult {
  success: boolean;
  platformPostId?: string;
  error?: string;
}

/**
 * Publish a post to a Facebook Page.
 * Uses the Page Access Token stored in SocialAccount.
 *
 * Single image: POST /{page-id}/photos
 * Multiple images: POST /{page-id}/photos (unpublished) → POST /{page-id}/feed (attached_media)
 * Text only: POST /{page-id}/feed
 */
export async function publishToFacebook(
  postId: string,
  socialAccountId: string,
  content: string,
  mediaUrls: string[]
): Promise<PublishResult> {
  try {
    // 1. Get social account + decrypt token
    const account = await prisma.socialAccount.findFirst({
      where: { id: socialAccountId, platform: "FACEBOOK", isConnected: true, deletedAt: null },
      select: { platformUserId: true, accessToken: true, username: true },
    });

    if (!account || !account.accessToken) {
      return { success: false, error: "Facebook hesabı bulunamadı veya token yok" };
    }

    const pageAccessToken = decryptToken(account.accessToken);
    const pageId = account.platformUserId;

    console.log(`[Facebook Publish] Starting for "${account.username}" (Page ${pageId}), post: ${postId}`);

    // Update post status to PUBLISHING
    await prisma.post.update({
      where: { id: postId },
      data: { status: "PUBLISHING" },
    });

    let platformPostId: string;

    if (mediaUrls.length === 0) {
      // ---- Text-only post ----
      console.log("[Facebook Publish] Text-only post");
      const res = await fetch(`${GRAPH_API}/${pageId}/feed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          access_token: pageAccessToken,
        }),
      });

      const data = (await res.json()) as { id?: string; error?: { message: string } };
      console.log("[Facebook Publish] Feed response:", JSON.stringify(data));

      if (data.error) {
        throw new Error(data.error.message);
      }

      platformPostId = data.id!;

    } else if (mediaUrls.length === 1) {
      // ---- Single image post ----
      const mediaUrl = mediaUrls[0]!;
      const isVideo = mediaUrl.endsWith(".mp4");

      if (isVideo) {
        // Video post
        console.log("[Facebook Publish] Single video post");
        const res = await fetch(`${GRAPH_API}/${pageId}/videos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file_url: mediaUrl,
            description: content,
            access_token: pageAccessToken,
          }),
        });

        const data = (await res.json()) as { id?: string; error?: { message: string } };
        console.log("[Facebook Publish] Video response:", JSON.stringify(data));

        if (data.error) throw new Error(data.error.message);
        platformPostId = data.id!;
      } else {
        // Photo post
        console.log("[Facebook Publish] Single photo post");
        const res = await fetch(`${GRAPH_API}/${pageId}/photos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: mediaUrl,
            caption: content,
            access_token: pageAccessToken,
          }),
        });

        const data = (await res.json()) as { id?: string; error?: { message: string } };
        console.log("[Facebook Publish] Photo response:", JSON.stringify(data));

        if (data.error) throw new Error(data.error.message);
        platformPostId = data.id!;
      }

    } else {
      // ---- Multi-photo post (carousel-like) ----
      // Step 1: Upload each photo as unpublished
      console.log(`[Facebook Publish] Multi-photo post (${mediaUrls.length} images)`);
      const photoIds: string[] = [];

      for (const mediaUrl of mediaUrls) {
        const isVideo = mediaUrl.endsWith(".mp4");
        if (isVideo) continue; // Skip videos in multi-photo posts

        const res = await fetch(`${GRAPH_API}/${pageId}/photos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: mediaUrl,
            published: false,
            access_token: pageAccessToken,
          }),
        });

        const data = (await res.json()) as { id?: string; error?: { message: string } };
        if (data.error) {
          throw new Error(`Photo upload error: ${data.error.message}`);
        }
        photoIds.push(data.id!);
        console.log(`[Facebook Publish] Unpublished photo: ${data.id}`);
      }

      // Step 2: Create feed post with attached_media
      const attachedMedia = photoIds.map((id) => ({ media_fbid: id }));
      const feedRes = await fetch(`${GRAPH_API}/${pageId}/feed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          attached_media: attachedMedia,
          access_token: pageAccessToken,
        }),
      });

      const feedData = (await feedRes.json()) as { id?: string; error?: { message: string } };
      console.log("[Facebook Publish] Multi-photo feed response:", JSON.stringify(feedData));

      if (feedData.error) throw new Error(feedData.error.message);
      platformPostId = feedData.id!;
    }

    // 3. Update post in DB
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        platformPostId,
      },
    });

    console.log(`[Facebook Publish] ✅ Published: ${platformPostId}`);
    return { success: true, platformPostId };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error";
    console.error(`[Facebook Publish] ❌ Error:`, err);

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
