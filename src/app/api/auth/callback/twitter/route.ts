import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForToken, getUserInfo } from "@/lib/oauth/twitter";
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
    console.error(`[Twitter Callback] User denied: ${error}`);
    return NextResponse.redirect(`${appUrl}/dashboard?error=twitter_denied`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=twitter_missing_params`);
  }

  // Validate CSRF state
  const cookieStore = await cookies();
  const savedState = cookieStore.get("twitter_oauth_state")?.value;
  const brandId = cookieStore.get("twitter_oauth_brand")?.value;
  const codeVerifier = cookieStore.get("twitter_oauth_verifier")?.value;

  if (!savedState || savedState !== state) {
    console.error("[Twitter Callback] CSRF state mismatch");
    return NextResponse.redirect(`${appUrl}/dashboard?error=twitter_csrf`);
  }

  if (!brandId) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=twitter_no_brand`);
  }

  if (!codeVerifier) {
    console.error("[Twitter Callback] Missing code_verifier");
    return NextResponse.redirect(`${appUrl}/dashboard?error=twitter_csrf`);
  }

  // Clean up cookies
  cookieStore.delete("twitter_oauth_state");
  cookieStore.delete("twitter_oauth_brand");
  cookieStore.delete("twitter_oauth_verifier");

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

    // 2. Exchange code for tokens (PKCE)
    const tokenData = await exchangeCodeForToken(code, codeVerifier);
    console.log("[Twitter Callback] Got tokens, expires_in:", tokenData.expires_in);

    const tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);
    const encryptedAccessToken = encryptToken(tokenData.access_token);
    const encryptedRefreshToken = tokenData.refresh_token
      ? encryptToken(tokenData.refresh_token)
      : null;

    // 3. Get user info
    const twitterUser = await getUserInfo(tokenData.access_token);
    console.log(`[Twitter Callback] User: @${twitterUser.username} (${twitterUser.id}), ${twitterUser.followers_count} followers`);

    // Use higher-res profile image (replace _normal with _400x400)
    const avatarUrl = twitterUser.profile_image_url
      ? twitterUser.profile_image_url.replace("_normal", "_400x400")
      : null;

    // 4. Save to DB
    await prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "TWITTER",
          platformUserId: twitterUser.id,
        },
      },
      update: {
        username: `@${twitterUser.username}`,
        displayName: twitterUser.name,
        avatarUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: twitterUser.followers_count,
        deletedAt: null,
      },
      create: {
        orgId: membership.orgId,
        brandId: brand.id,
        platform: "TWITTER",
        platformUserId: twitterUser.id,
        username: `@${twitterUser.username}`,
        displayName: twitterUser.name,
        avatarUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: twitterUser.followers_count,
      },
    });

    console.log(`[Twitter Callback] Saved: @${twitterUser.username}`);

    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?success=twitter`
    );
  } catch (err) {
    console.error("[Twitter Callback] Error:", err);
    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?error=twitter_failed`
    );
  }
}
