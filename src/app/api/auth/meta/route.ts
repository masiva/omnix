import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getMetaAuthUrl } from "@/lib/oauth/meta";

export async function GET(request: NextRequest): Promise<NextResponse> {
  // Get brandId from query params
  const { searchParams } = request.nextUrl;
  const brandId = searchParams.get("brandId");

  if (!brandId) {
    return NextResponse.json({ error: "brandId is required" }, { status: 400 });
  }

  // Generate CSRF state token
  const stateToken = randomBytes(32).toString("hex");

  // Store state + brandId in cookie (httpOnly, secure)
  const cookieStore = await cookies();
  cookieStore.set("meta_oauth_state", stateToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600, // 10 minutes
    path: "/",
  });
  cookieStore.set("meta_oauth_brand", brandId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  // Redirect to Meta
  const authUrl = getMetaAuthUrl(stateToken);
  return NextResponse.redirect(authUrl);
}
