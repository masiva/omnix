// Twitter/X OAuth 2.0 + PKCE Helper
// Docs: https://developer.twitter.com/en/docs/authentication/oauth-2-0/authorization-code

import { randomBytes } from "crypto";

const TWITTER_AUTH_BASE = "https://x.com/i/oauth2/authorize";
const TWITTER_TOKEN_URL = "https://api.twitter.com/2/oauth2/token";
const TWITTER_API_BASE = "https://api.twitter.com/2";

const SCOPES = ["tweet.read", "users.read", "offline.access"].join(" ");

function getClientId(): string {
  const id = process.env.TWITTER_CLIENT_ID;
  if (!id) throw new Error("TWITTER_CLIENT_ID is not set");
  return id;
}

function getClientSecret(): string {
  const secret = process.env.TWITTER_CLIENT_SECRET;
  if (!secret) throw new Error("TWITTER_CLIENT_SECRET is not set");
  return secret;
}

function getRedirectUri(): string {
  const uri = process.env.TWITTER_REDIRECT_URI;
  if (!uri) throw new Error("TWITTER_REDIRECT_URI is not set");
  return uri;
}

// ---- PKCE ----

/** Generate a random code_verifier (43–128 chars, URL-safe) */
export function generateCodeVerifier(): string {
  return randomBytes(64)
    .toString("base64url")
    .slice(0, 43);
}

// ---- Auth URL ----

export function getTwitterAuthUrl(state: string, codeVerifier: string): string {
  const clientId = getClientId();
  const redirectUri = getRedirectUri();

  // Build URL with %20 encoding for scopes (Twitter rejects +)
  const encodedScope = SCOPES.split(" ").join("%20");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    code_challenge: codeVerifier,
    code_challenge_method: "plain",
  });

  const url = `${TWITTER_AUTH_BASE}?${params.toString()}&scope=${encodedScope}`;
  console.log("[Twitter OAuth] Auth URL:", url);
  return url;
}

// ---- Token Exchange ----

interface TwitterTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

function getBasicAuthHeader(): string {
  const credentials = `${getClientId()}:${getClientSecret()}`;
  return `Basic ${Buffer.from(credentials).toString("base64")}`;
}

export async function exchangeCodeForToken(
  code: string,
  codeVerifier: string
): Promise<TwitterTokenResponse> {
  const res = await fetch(TWITTER_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: getBasicAuthHeader(),
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: getRedirectUri(),
      code_verifier: codeVerifier,
    }),
  });

  const data = await res.json();
  if (data.error) {
    console.error("[Twitter OAuth] Token exchange error:", data);
    throw new Error(data.error_description ?? data.error);
  }

  return data as TwitterTokenResponse;
}

// ---- Refresh Token ----

export async function refreshAccessToken(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const res = await fetch(TWITTER_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: getBasicAuthHeader(),
    },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();
  if (data.error) {
    console.error("[Twitter OAuth] Token refresh error:", data);
    throw new Error(data.error_description ?? data.error);
  }

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_in: data.expires_in,
  };
}

// ---- User Info ----

export interface TwitterUser {
  id: string;
  name: string;
  username: string;
  profile_image_url: string;
  followers_count: number;
}

export async function getUserInfo(accessToken: string): Promise<TwitterUser> {
  const res = await fetch(
    `${TWITTER_API_BASE}/users/me?user.fields=profile_image_url,public_metrics`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  const data = await res.json();

  if (data.errors) {
    console.error("[Twitter OAuth] User API error:", data.errors);
    throw new Error(data.errors[0]?.message ?? "Failed to fetch user info");
  }

  if (!data.data) {
    throw new Error("No user data returned from Twitter API");
  }

  const user = data.data;
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    profile_image_url: user.profile_image_url ?? "",
    followers_count: user.public_metrics?.followers_count ?? 0,
  };
}
