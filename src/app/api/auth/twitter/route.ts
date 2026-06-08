import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { generateCodeVerifier, getTwitterAuthUrl } from "@/lib/oauth/twitter";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const brandId = searchParams.get("brandId");

  if (!brandId) {
    return NextResponse.json({ error: "brandId is required" }, { status: 400 });
  }

  // Generate CSRF state token
  const stateToken = randomBytes(32).toString("hex");

  // Generate PKCE code_verifier
  const codeVerifier = generateCodeVerifier();

  // Store state, brandId, and code_verifier in cookies
  const cookieStore = await cookies();
  cookieStore.set("twitter_oauth_state", stateToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  cookieStore.set("twitter_oauth_brand", brandId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  cookieStore.set("twitter_oauth_verifier", codeVerifier, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  // Redirect to Twitter
  const authUrl = getTwitterAuthUrl(stateToken, codeVerifier);
  return NextResponse.redirect(authUrl);
}
