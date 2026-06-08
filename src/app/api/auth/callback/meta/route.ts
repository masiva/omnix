import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeCodeForToken,
  getLongLivedToken,
  getConnectedPages,
  getInstagramAccount,
  getMetaUserProfile,
} from "@/lib/oauth/meta";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorReason = searchParams.get("error_reason");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://localhost:3443";

  // User denied access
  if (error) {
    console.error(`[Meta Callback] User denied: ${error} - ${errorReason}`);
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_denied`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_missing_params`);
  }

  // Validate CSRF state
  const cookieStore = await cookies();
  const savedState = cookieStore.get("meta_oauth_state")?.value;
  const brandId = cookieStore.get("meta_oauth_brand")?.value;

  if (!savedState || savedState !== state) {
    console.error("[Meta Callback] CSRF state mismatch");
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_csrf`);
  }

  if (!brandId) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=meta_no_brand`);
  }

  // Clean up state cookies
  cookieStore.delete("meta_oauth_state");
  cookieStore.delete("meta_oauth_brand");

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

    // 2. Exchange code → short-lived → long-lived token
    const tokenData = await exchangeCodeForToken(code);
    console.log("[Meta Callback] Got short-lived token");

    const longLived = await getLongLivedToken(tokenData.access_token);
    console.log("[Meta Callback] Got long-lived token, expires_in:", longLived.expires_in);

    const tokenExpiry = new Date(Date.now() + longLived.expires_in * 1000);

    // 3. Get user profile (for logging only — NOT saved to DB)
    const profile = await getMetaUserProfile(longLived.access_token);
    console.log(`[Meta Callback] User: ${profile.name} (${profile.id})`);

    // 4. Get pages — ONLY pages are saved, never personal profiles
    console.log("[Meta Callback] Fetching pages...");
    const pages = await getConnectedPages(longLived.access_token).catch((err) => {
      console.error("[Meta Callback] Pages API error:", err);
      return [];
    });
    console.log(`[Meta Callback] Found ${pages.length} pages:`, pages.map(p => `${p.name} (${p.id})`));

    if (pages.length === 0) {
      console.log("[Meta Callback] No pages found — nothing to save");
      return NextResponse.redirect(
        `${appUrl}/dashboard/brands/${brandId}/connections?error=no_pages`
      );
    }

    let savedCount = 0;
    let instagramFound = false;

    for (const page of pages) {
      const encryptedPageToken = encryptToken(page.access_token);

      // Save Facebook Page
      const pageAvatarUrl = page.picture?.data?.url ?? null;
      await prisma.socialAccount.upsert({
        where: {
          platform_platformUserId: {
            platform: "FACEBOOK",
            platformUserId: page.id,
          },
        },
        update: {
          username: page.name,
          displayName: page.name,
          avatarUrl: pageAvatarUrl,
          accessToken: encryptedPageToken,
          tokenExpiresAt: tokenExpiry,
          isConnected: true,
          deletedAt: null,
        },
        create: {
          orgId: membership.orgId,
          brandId: brand.id,
          platform: "FACEBOOK",
          platformUserId: page.id,
          username: page.name,
          displayName: page.name,
          avatarUrl: pageAvatarUrl,
          accessToken: encryptedPageToken,
          tokenExpiresAt: tokenExpiry,
          isConnected: true,
        },
      });
      savedCount++;
      console.log(`[Meta Callback] Saved FB page: ${page.name}`);

      // Check for Instagram Business account
      const igAccount = await getInstagramAccount(page.id, page.access_token);
      if (igAccount) {
        await prisma.socialAccount.upsert({
          where: {
            platform_platformUserId: {
              platform: "INSTAGRAM",
              platformUserId: igAccount.id,
            },
          },
          update: {
            username: `@${igAccount.username}`,
            displayName: igAccount.name,
            avatarUrl: igAccount.profile_picture_url,
            accessToken: encryptedPageToken,
            tokenExpiresAt: tokenExpiry,
            isConnected: true,
            followerCount: igAccount.followers_count,
            deletedAt: null,
          },
          create: {
            orgId: membership.orgId,
            brandId: brand.id,
            platform: "INSTAGRAM",
            platformUserId: igAccount.id,
            username: `@${igAccount.username}`,
            displayName: igAccount.name,
            avatarUrl: igAccount.profile_picture_url,
            accessToken: encryptedPageToken,
            tokenExpiresAt: tokenExpiry,
            isConnected: true,
            followerCount: igAccount.followers_count,
          },
        });
        savedCount++;
        instagramFound = true;
        console.log(`[Meta Callback] Saved IG: @${igAccount.username}`);
      }
    }

    console.log(`[Meta Callback] Done — saved ${savedCount} accounts`);

    const successParam = instagramFound ? "meta" : "meta_fb_only";
    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?success=${successParam}`
    );
  } catch (err) {
    console.error("[Meta Callback] Error:", err);
    return NextResponse.redirect(
      `${appUrl}/dashboard/brands/${brandId}/connections?error=meta_failed`
    );
  }
}
