import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getYouTubeAuthUrl } from "@/lib/oauth/youtube";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const brandId = searchParams.get("brandId");

  if (!brandId) {
    return NextResponse.json({ error: "brandId is required" }, { status: 400 });
  }

  // Generate CSRF state token
  const stateToken = randomBytes(32).toString("hex");

  // Store state + brandId in cookie (httpOnly, secure)
  const cookieStore = await cookies();
  cookieStore.set("youtube_oauth_state", stateToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  cookieStore.set("youtube_oauth_brand", brandId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  // Redirect to Google
  const authUrl = getYouTubeAuthUrl(stateToken);
  return NextResponse.redirect(authUrl);
}
