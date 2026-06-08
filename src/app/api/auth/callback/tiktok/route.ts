import { NextResponse, type NextRequest } from "next/server";
import { exchangeCodeForToken, getUserInfo } from "@/lib/oauth/tiktok";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://localhost:3443";

  // ─── Step 1: If this request came via ngrok, redirect to localhost ───
  // TikTok callback arrives at ngrok domain where localhost cookies (auth, etc.)
  // are not available. Redirect to localhost with all params preserved.
  const host = request.headers.get("host") ?? "";
  const isNgrok = host.includes("ngrok");

  if (isNgrok) {
    const localhostUrl = new URL(request.nextUrl.pathname, appUrl);
    // Forward all query params
    searchParams.forEach((value, key) => {
      localhostUrl.searchParams.set(key, value);
    });
    console.log("[TikTok Callback] Redirecting from ngrok to localhost:", localhostUrl.toString());
    return NextResponse.redirect(localhostUrl.toString());
  }

  // ─── Step 2: Now on localhost — cookies are available ───

  // User denied access
  if (error) {
    console.error(`[TikTok Callback] Error: ${error} — ${errorDescription}`);
    return NextResponse.redirect(`${appUrl}/dashboard?error=tiktok_denied`);
  }

  if (!code || !state) {
    console.error("[TikTok Callback] Missing code or state");
    return NextResponse.redirect(`${appUrl}/dashboard?error=tiktok_missing_params`);
  }

  // Decode state payload (contains brandId + verifier + csrf)
  let brandId: string;
  let codeVerifier: string;

  try {
    const stateJson = Buffer.from(state, "base64url").toString("utf-8");
    const stateData = JSON.parse(stateJson);
    brandId = stateData.brandId;
    codeVerifier = stateData.verifier;

    if (!brandId || !codeVerifier) {
      throw new Error("Missing brandId or verifier in state");
    }

    console.log("[TikTok Callback] State decoded — brandId:", brandId);
  } catch (err) {
    console.error("[TikTok Callback] Failed to decode state:", err);
    return NextResponse.redirect(`${appUrl}/dashboard?error=tiktok_csrf`);
  }

  try {
    // 1. Verify user via Supabase session cookie (available on localhost)
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error("[TikTok Callback] No authenticated user");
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
    console.log("[TikTok Callback] Exchanging code for token...");
    const tokenData = await exchangeCodeForToken(code, codeVerifier);
    console.log("[TikTok Callback] Got tokens, expires_in:", tokenData.expires_in, "open_id:", tokenData.open_id);

    const tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);
    const encryptedAccessToken = encryptToken(tokenData.access_token);
    const encryptedRefreshToken = tokenData.refresh_token
      ? encryptToken(tokenData.refresh_token)
      : null;

    // 3. Get user info
    console.log("[TikTok Callback] Fetching user info...");
    const tiktokUser = await getUserInfo(tokenData.access_token);
    console.log(`[TikTok Callback] User: @${tiktokUser.username || tiktokUser.display_name} (${tiktokUser.open_id}), ${tiktokUser.follower_count} followers`);

    const platformUserId = tiktokUser.open_id || tokenData.open_id;
    const username = tiktokUser.username
      ? `@${tiktokUser.username}`
      : tiktokUser.display_name || platformUserId;

    // 4. Save to DB
    await prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "TIKTOK",
          platformUserId,
        },
      },
      update: {
        username,
        displayName: tiktokUser.display_name || username,
        avatarUrl: tiktokUser.avatar_url || null,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: tiktokUser.follower_count,
        deletedAt: null,
      },
      create: {
        orgId: membership.orgId,
        brandId: brand.id,
        platform: "TIKTOK",
        platformUserId,
        username,
        displayName: tiktokUser.display_name || username,
        avatarUrl: tiktokUser.avatar_url || null,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: tokenExpiry,
        isConnected: true,
        followerCount: tiktokUser.follower_count,
      },
    });

    console.log(`[TikTok Callback] ✅ Saved: ${username}`);

    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?success=tiktok`
    );
  } catch (err) {
    console.error("[TikTok Callback] Error:", err);
    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?error=tiktok_failed`
    );
  }
}
