import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { generateCodeVerifier, getTikTokAuthUrl } from "@/lib/oauth/tiktok";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const brandId = searchParams.get("brandId");

  if (!brandId) {
    return NextResponse.json({ error: "brandId is required" }, { status: 400 });
  }

  // Generate CSRF state token
  const csrfToken = randomBytes(32).toString("hex");

  // Generate PKCE code_verifier
  const codeVerifier = generateCodeVerifier();

  // TikTok callback comes from ngrok domain, so cookies set on localhost
  // won't be readable. Pack state+brand+verifier into the state parameter.
  // TikTok returns this state parameter in the callback.
  const statePayload = JSON.stringify({
    csrf: csrfToken,
    brandId,
    verifier: codeVerifier,
  });
  const encodedState = Buffer.from(statePayload).toString("base64url");

  // Redirect to TikTok
  const authUrl = getTikTokAuthUrl(encodedState, codeVerifier);
  return NextResponse.redirect(authUrl);
}
