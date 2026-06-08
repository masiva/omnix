// TikTok OAuth 2.0 + PKCE Helper
// Docs: https://developers.tiktok.com/doc/oauth-user-access-token-management/

import { createHash, randomBytes } from "crypto";

const TIKTOK_AUTH_BASE = "https://www.tiktok.com/v2/auth/authorize/";
const TIKTOK_TOKEN_URL = "https://open.tiktokapis.com/v2/oauth/token/";
const TIKTOK_API_BASE = "https://open.tiktokapis.com/v2";

const SCOPES = "user.info.basic";

function getClientKey(): string {
  const key = process.env.TIKTOK_CLIENT_KEY;
  if (!key) throw new Error("TIKTOK_CLIENT_KEY is not set");
  return key;
}

function getClientSecret(): string {
  const secret = process.env.TIKTOK_CLIENT_SECRET;
  if (!secret) throw new Error("TIKTOK_CLIENT_SECRET is not set");
  return secret;
}

function getRedirectUri(): string {
  const uri = process.env.TIKTOK_REDIRECT_URI;
  if (!uri) throw new Error("TIKTOK_REDIRECT_URI is not set");
  return uri;
}

// ---- PKCE ----

/** Generate a random code_verifier (43–128 chars, URL-safe) */
export function generateCodeVerifier(): string {
  return randomBytes(64)
    .toString("base64url")
    .slice(0, 43);
}

/** SHA256 hash → base64url encoded code_challenge */
export function generateCodeChallenge(verifier: string): string {
  return createHash("sha256")
    .update(verifier)
    .digest("base64url");
}

// ---- Auth URL ----

export function getTikTokAuthUrl(state: string, codeVerifier: string): string {
  const codeChallenge = generateCodeChallenge(codeVerifier);

  const params = new URLSearchParams({
    client_key: getClientKey(),
    redirect_uri: getRedirectUri(),
    scope: SCOPES,
    response_type: "code",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  const url = `${TIKTOK_AUTH_BASE}?${params.toString()}`;
  console.log("[TikTok OAuth] Auth URL:", url);
  return url;
}

// ---- Token Exchange ----

interface TikTokTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  open_id: string;
  scope: string;
  token_type: string;
}

export async function exchangeCodeForToken(
  code: string,
  codeVerifier: string
): Promise<TikTokTokenResponse> {
  const res = await fetch(TIKTOK_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_key: getClientKey(),
      client_secret: getClientSecret(),
      code,
      grant_type: "authorization_code",
      redirect_uri: getRedirectUri(),
      code_verifier: codeVerifier,
    }),
  });

  console.log("[TikTok OAuth] Token exchange response status:", res.status);
  const data = await res.json();
  console.log("[TikTok OAuth] Token exchange raw response:", JSON.stringify(data, null, 2));

  if (data.error || (data.data && data.data.error_code)) {
    const errMsg = data.error_description ?? data.data?.description ?? data.error ?? "Unknown error";
    console.error("[TikTok OAuth] Token exchange error:", JSON.stringify(data));
    throw new Error(errMsg);
  }

  // TikTok wraps response in a "data" field
  const tokenData = data.data ?? data;

  if (!tokenData.access_token) {
    console.error("[TikTok OAuth] No access_token in response:", JSON.stringify(data));
    throw new Error("No access_token returned from TikTok");
  }

  return tokenData as TikTokTokenResponse;
}

// ---- Refresh Token ----

export async function refreshAccessToken(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const res = await fetch(TIKTOK_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_key: getClientKey(),
      client_secret: getClientSecret(),
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  const data = await res.json();
  const tokenData = data.data ?? data;

  if (!tokenData.access_token) {
    console.error("[TikTok OAuth] Token refresh error:", JSON.stringify(data));
    throw new Error("Failed to refresh TikTok token");
  }

  return {
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    expires_in: tokenData.expires_in,
  };
}

// ---- User Info ----

export interface TikTokUser {
  open_id: string;
  union_id: string;
  display_name: string;
  username: string;
  avatar_url: string;
  follower_count: number;
  following_count: number;
  likes_count: number;
  video_count: number;
}

export async function getUserInfo(accessToken: string): Promise<TikTokUser> {
  const fields = [
    "open_id",
    "union_id",
    "avatar_url",
    "display_name",
  ].join(",");

  const url = `${TIKTOK_API_BASE}/user/info/?fields=${fields}`;
  console.log("[TikTok OAuth] User info URL:", url);

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  console.log("[TikTok OAuth] User info response status:", res.status);
  const data = await res.json();
  console.log("[TikTok OAuth] User info raw response:", JSON.stringify(data, null, 2));

  // TikTok v2 API error format: { "error": { "code": "...", "message": "..." } }
  if (data.error && data.error.code && data.error.code !== "ok") {
    console.error("[TikTok OAuth] User API error:", JSON.stringify(data.error));
    throw new Error(data.error.message ?? `TikTok API error: ${data.error.code}`);
  }

  const user = data.data?.user;
  if (!user) {
    // Some sandbox/test accounts may not return user data — log but don't crash
    console.warn("[TikTok OAuth] No user data in response, using fallback");
    return {
      open_id: "",
      union_id: "",
      display_name: "TikTok User",
      username: "",
      avatar_url: "",
      follower_count: 0,
      following_count: 0,
      likes_count: 0,
      video_count: 0,
    };
  }

  return {
    open_id: user.open_id ?? "",
    union_id: user.union_id ?? "",
    display_name: user.display_name ?? "",
    username: user.username ?? "",
    avatar_url: user.avatar_url ?? "",
    follower_count: user.follower_count ?? 0,
    following_count: user.following_count ?? 0,
    likes_count: user.likes_count ?? 0,
    video_count: user.video_count ?? 0,
  };
}
