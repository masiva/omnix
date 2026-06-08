import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { decryptToken, encryptToken } from "@/lib/crypto";

// Platform-specific user info fetchers
async function fetchMetaProfile(accessToken: string, platformUserId: string) {
  // For Facebook pages, use the page token
  const res = await fetch(
    `https://graph.facebook.com/v22.0/${platformUserId}?fields=name,picture.width(200).height(200)&access_token=${accessToken}`
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return {
    displayName: data.name ?? null,
    avatarUrl: data.picture?.data?.url ?? null,
    username: null as string | null,
    followerCount: null as number | null,
  };
}

async function fetchYouTubeProfile(accessToken: string) {
  const res = await fetch(
    "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true",
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  const channel = data.items?.[0];
  if (!channel) throw new Error("No YouTube channel found");
  return {
    displayName: channel.snippet.title ?? null,
    avatarUrl: channel.snippet.thumbnails?.high?.url ?? channel.snippet.thumbnails?.default?.url ?? null,
    username: channel.snippet.title ?? null,
    followerCount: parseInt(channel.statistics?.subscriberCount ?? "0", 10),
  };
}

async function fetchTwitterProfile(accessToken: string) {
  const res = await fetch(
    "https://api.twitter.com/2/users/me?user.fields=name,username,profile_image_url,public_metrics",
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  const user = data.data;
  if (!user) throw new Error("No Twitter user data");
  return {
    displayName: user.name ?? null,
    avatarUrl: user.profile_image_url?.replace("_normal", "_400x400") ?? null,
    username: user.username ? `@${user.username}` : null,
    followerCount: user.public_metrics?.followers_count ?? null,
  };
}

async function fetchTikTokProfile(accessToken: string) {
  const fields = "open_id,avatar_url,display_name";
  const res = await fetch(
    `https://open.tiktokapis.com/v2/user/info/?fields=${fields}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  const user = data.data?.user;
  if (!user) throw new Error("No TikTok user data");
  return {
    displayName: user.display_name ?? null,
    avatarUrl: user.avatar_url ?? null,
    username: user.username ? `@${user.username}` : null,
    followerCount: user.follower_count ?? null,
  };
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { accountId } = body;

    if (!accountId) {
      return NextResponse.json({ error: "accountId is required" }, { status: 400 });
    }

    // Verify user
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get account with org verification
    const membership = await prisma.membership.findFirst({
      where: { userId: user.id, organization: { deletedAt: null } },
      select: { orgId: true },
    });
    if (!membership) {
      return NextResponse.json({ error: "No organization" }, { status: 403 });
    }

    const account = await prisma.socialAccount.findFirst({
      where: {
        id: accountId,
        orgId: membership.orgId,
        isConnected: true,
        deletedAt: null,
      },
    });

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (!account.accessToken) {
      return NextResponse.json({ error: "No access token" }, { status: 400 });
    }

    // Decrypt access token
    const accessToken = decryptToken(account.accessToken);

    // Fetch updated profile based on platform
    let profile: {
      displayName: string | null;
      avatarUrl: string | null;
      username: string | null;
      followerCount: number | null;
    };

    switch (account.platform) {
      case "INSTAGRAM":
      case "FACEBOOK":
        profile = await fetchMetaProfile(accessToken, account.platformUserId);
        break;
      case "YOUTUBE":
        profile = await fetchYouTubeProfile(accessToken);
        break;
      case "TWITTER":
        profile = await fetchTwitterProfile(accessToken);
        break;
      case "TIKTOK":
        profile = await fetchTikTokProfile(accessToken);
        break;
      default:
        return NextResponse.json({ error: "Platform not supported" }, { status: 400 });
    }

    // Update DB with fresh data
    const updated = await prisma.socialAccount.update({
      where: { id: accountId },
      data: {
        ...(profile.displayName !== null && { displayName: profile.displayName }),
        ...(profile.avatarUrl !== null && { avatarUrl: profile.avatarUrl }),
        ...(profile.username !== null && { username: profile.username }),
        ...(profile.followerCount !== null && { followerCount: profile.followerCount }),
      },
      select: {
        id: true,
        platform: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        followerCount: true,
      },
    });

    console.log(`[Refresh] ✅ ${account.platform}: ${updated.displayName}`);

    return NextResponse.json({ success: true, account: updated });
  } catch (err) {
    console.error("[Refresh] Error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
