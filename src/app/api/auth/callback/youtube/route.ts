import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForToken, getChannelInfo } from "@/lib/oauth/youtube";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://localhost:3443";

  // User denied access
  if (error) {
    console.error(`[YouTube Callback] User denied: ${error}`);
    return NextResponse.redirect(`${appUrl}/dashboard?error=youtube_denied`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=youtube_missing_params`);
  }

  // Validate CSRF state
  const cookieStore = await cookies();
  const savedState = cookieStore.get("youtube_oauth_state")?.value;
  const brandId = cookieStore.get("youtube_oauth_brand")?.value;

  if (!savedState || savedState !== state) {
    console.error("[YouTube Callback] CSRF state mismatch");
    return NextResponse.redirect(`${appUrl}/dashboard?error=youtube_csrf`);
  }

  if (!brandId) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=youtube_no_brand`);
  }

  // Clean up state cookies
  cookieStore.delete("youtube_oauth_state");
  cookieStore.delete("youtube_oauth_brand");

  try {
    // 1. Verify user
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.redirect(`${appUrl}/login`);
    }

    const membership = await prisma.membership.findFirst({
      where: { userId: user.id, organization: { deletedAt: null } },
      select: { orgId: true },
    });
    if (!membership) {
      return NextResponse.redirect(`${appUrl}/dashboard?error=no_org`);
    }

    const brand = await prisma.brand.findFirst({
      where: { id: brandId, orgId: membership.orgId, deletedAt: null },
      select: { id: true },
    });
    if (!brand) {
      return NextResponse.redirect(`${appUrl}/dashboard?error=invalid_brand`);
    }

    // 2. Exchange code for tokens
    const tokenData = await exchangeCodeForToken(code);
    console.log("[YouTube Callback] Got tokens, expires_in:", tokenData.expires_in);

    const tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);
    const encryptedAccessToken = encryptToken(tokenData.access_token);
    const encryptedRefreshToken = tokenData.refresh_token
      ? encryptToken(tokenData.refresh_token)
      : null;

    // 3. Get YouTube channel info
    const channel = await getChannelInfo(tokenData.access_token);
    console.log(`[YouTube Callback] Channel: ${channel.title} (${channel.id}), ${channel.subscriberCount} subscribers`);

    // 4. Save to DB
    await prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "YOUTUBE",
          platformUserId: channel.id,
        },
      },
      update: {
        username: channel.title,
        displayName: channel.title,
        avatarUrl: channel.thumbnailUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: channel.subscriberCount,
        deletedAt: null,
      },
      create: {
        orgId: membership.orgId,
        brandId: brand.id,
        platform: "YOUTUBE",
        platformUserId: channel.id,
        username: channel.title,
        displayName: channel.title,
        avatarUrl: channel.thumbnailUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: channel.subscriberCount,
      },
    });

    console.log(`[YouTube Callback] Saved channel: ${channel.title}`);

    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?success=youtube`
    );
  } catch (err) {
    console.error("[YouTube Callback] Error:", err);
    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?error=youtube_failed`
    );
  }
}
