import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { publishToInstagram } from "@/lib/services/instagram-publish";
import { publishToFacebook } from "@/lib/services/facebook-publish";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
): Promise<NextResponse> {
  const { postId } = await params;

  try {
    // Auth check
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const membership = await prisma.membership.findFirst({
      where: { userId: user.id, organization: { deletedAt: null } },
      select: { orgId: true },
    });
    if (!membership) {
      return NextResponse.json({ error: "No organization" }, { status: 403 });
    }

    // Get post with social account
    const post = await prisma.post.findFirst({
      where: { id: postId, orgId: membership.orgId, deletedAt: null },
      include: {
        socialAccount: {
          select: { id: true, platform: true, username: true },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post bulunamadı" }, { status: 404 });
    }

    console.log(`[Publish API] Post found: id=${post.id}, status=${post.status}, platform=${post.socialAccount?.platform}, mediaUrls=${post.mediaUrls.length}`);

    if (!post.socialAccount) {
      console.log("[Publish API] No social account linked");
      return NextResponse.json({ error: "Post'a bağlı sosyal hesap yok" }, { status: 400 });
    }

    if (post.status === "PUBLISHED") {
      console.log("[Publish API] Already published, skipping");
      return NextResponse.json({ error: "Bu post zaten yayınlanmış" }, { status: 400 });
    }

    console.log(`[Publish API] Publishing to ${post.socialAccount.platform} (@${post.socialAccount.username})`);

    // Dispatch to platform-specific publisher
    let result: { success: boolean; platformPostId?: string; error?: string };
    switch (post.socialAccount.platform) {
      case "INSTAGRAM":
        result = await publishToInstagram(
          post.id,
          post.socialAccount.id,
          post.content ?? "",
          post.mediaUrls
        );
        break;
      case "FACEBOOK":
        result = await publishToFacebook(
          post.id,
          post.socialAccount.id,
          post.content ?? "",
          post.mediaUrls
        );
        break;
      default:
        console.log(`[Publish API] Unsupported platform: ${post.socialAccount.platform}`);
        return NextResponse.json(
          { error: `${post.socialAccount.platform} yayınlama henüz desteklenmiyor` },
          { status: 400 }
        );
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Yayınlama başarısız" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      platformPostId: result.platformPostId,
    });
  } catch (err) {
    console.error("[Publish API] Error:", err);
    return NextResponse.json(
      { error: "Yayınlama sırasında hata oluştu" },
      { status: 500 }
    );
  }
}
