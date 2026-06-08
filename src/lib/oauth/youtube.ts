// Google (YouTube) OAuth 2.0 Helper
// Docs: https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps

const GOOGLE_AUTH_BASE = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

const SCOPES = [
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.force-ssl",
  "https://www.googleapis.com/auth/yt-analytics.readonly",
].join(" ");

function getClientId(): string {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id) throw new Error("GOOGLE_CLIENT_ID is not set");
  return id;
}

function getClientSecret(): string {
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!secret) throw new Error("GOOGLE_CLIENT_SECRET is not set");
  return secret;
}

function getRedirectUri(): string {
  const uri = process.env.GOOGLE_REDIRECT_URI;
  if (!uri) throw new Error("GOOGLE_REDIRECT_URI is not set");
  return uri;
}

// ---- Auth URL ----

export function getYouTubeAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: getClientId(),
    redirect_uri: getRedirectUri(),
    response_type: "code",
    scope: SCOPES,
    state,
    access_type: "offline",
    prompt: "consent",
  });
  return `${GOOGLE_AUTH_BASE}?${params.toString()}`;
}

// ---- Token Exchange ----

interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

export async function exchangeCodeForToken(code: string): Promise<GoogleTokenResponse> {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: getClientId(),
      client_secret: getClientSecret(),
      redirect_uri: getRedirectUri(),
      grant_type: "authorization_code",
    }),
  });

  const data = await res.json();
  if (data.error) {
    console.error("[YouTube OAuth] Token exchange error:", data);
    throw new Error(data.error_description ?? data.error);
  }

  return data as GoogleTokenResponse;
}

// ---- Refresh Token ----

export async function refreshAccessToken(refreshToken: string): Promise<{ access_token: string; expires_in: number }> {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: getClientId(),
      client_secret: getClientSecret(),
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();
  if (data.error) {
    console.error("[YouTube OAuth] Token refresh error:", data);
    throw new Error(data.error_description ?? data.error);
  }

  return { access_token: data.access_token, expires_in: data.expires_in };
}

// ---- Channel Info ----

export interface YouTubeChannel {
  id: string;
  title: string;
  subscriberCount: number;
  videoCount: number;
  thumbnailUrl: string;
}

export async function getChannelInfo(accessToken: string): Promise<YouTubeChannel> {
  const res = await fetch(
    `${YOUTUBE_API_BASE}/channels?part=snippet,statistics&mine=true`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  const data = await res.json();

  if (data.error) {
    console.error("[YouTube OAuth] Channel API error:", data.error);
    throw new Error(data.error.message ?? "Failed to fetch channel info");
  }

  if (!data.items || data.items.length === 0) {
    throw new Error("No YouTube channel found for this account");
  }

  const channel = data.items[0];
  return {
    id: channel.id,
    title: channel.snippet.title,
    subscriberCount: parseInt(channel.statistics.subscriberCount ?? "0", 10),
    videoCount: parseInt(channel.statistics.videoCount ?? "0", 10),
    thumbnailUrl: channel.snippet.thumbnails?.medium?.url ?? channel.snippet.thumbnails?.default?.url ?? "",
  };
}
