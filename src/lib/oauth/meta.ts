// Meta (Facebook/Instagram) OAuth 2.0 Helper
// Docs: https://developers.facebook.com/docs/facebook-login/guides/advanced/manual-flow

const META_AUTH_BASE = "https://www.facebook.com/v22.0/dialog/oauth";
const META_GRAPH_BASE = "https://graph.facebook.com/v22.0";

const SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_read_user_content",
  "pages_manage_posts",
  "pages_manage_metadata",
  "business_management",
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_insights",
  "public_profile",
  "email",
].join(",");

function getAppId(): string {
  const id = process.env.META_APP_ID;
  if (!id) throw new Error("META_APP_ID is not set");
  return id;
}

function getAppSecret(): string {
  const secret = process.env.META_APP_SECRET;
  if (!secret) throw new Error("META_APP_SECRET is not set");
  return secret;
}

function getRedirectUri(): string {
  const uri = process.env.META_REDIRECT_URI;
  if (!uri) throw new Error("META_REDIRECT_URI is not set");
  return uri;
}

// ---- Auth URL ----

export function getMetaAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: getAppId(),
    redirect_uri: getRedirectUri(),
    scope: SCOPES,
    response_type: "code",
    state,
    auth_type: "rerequest",
  });
  return `${META_AUTH_BASE}?${params.toString()}`;
}

// ---- Exchange code for short-lived token ----

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export async function exchangeCodeForToken(code: string): Promise<TokenResponse> {
  const params = new URLSearchParams({
    client_id: getAppId(),
    client_secret: getAppSecret(),
    redirect_uri: getRedirectUri(),
    code,
  });

  const res = await fetch(`${META_GRAPH_BASE}/oauth/access_token?${params.toString()}`);
  const data = await res.json();

  if (data.error) {
    console.error("[Meta OAuth] Token exchange error:", data.error);
    throw new Error(data.error.message ?? "Token exchange failed");
  }

  return data as TokenResponse;
}

// ---- Exchange short-lived for long-lived token (60 days) ----

export async function getLongLivedToken(
  shortToken: string
): Promise<{ access_token: string; expires_in: number }> {
  const params = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: getAppId(),
    client_secret: getAppSecret(),
    fb_exchange_token: shortToken,
  });

  const res = await fetch(`${META_GRAPH_BASE}/oauth/access_token?${params.toString()}`);
  const data = await res.json();

  if (data.error) {
    console.error("[Meta OAuth] Long-lived token error:", data.error);
    throw new Error(data.error.message ?? "Long-lived token exchange failed");
  }

  return { access_token: data.access_token, expires_in: data.expires_in ?? 5184000 };
}

// ---- Get Facebook Pages ----

export interface MetaPage {
  id: string;
  name: string;
  access_token: string;
  category: string;
  tasks?: string[];
  picture?: {
    data?: {
      url?: string;
    };
  };
}

export async function getConnectedPages(accessToken: string): Promise<MetaPage[]> {
  const url = `${META_GRAPH_BASE}/me/accounts?fields=id,name,access_token,category,tasks,picture.type(large)&access_token=${accessToken}`;
  console.log("[Meta OAuth] Fetching pages from:", url.replace(accessToken, "TOKEN_HIDDEN"));
  
  const res = await fetch(url);
  const data = await res.json();
  
  console.log("[Meta OAuth] Pages raw response:", JSON.stringify(data));

  if (data.error) {
    console.error("[Meta OAuth] Pages error:", data.error);
    throw new Error(data.error.message ?? "Failed to fetch pages");
  }

  return (data.data ?? []) as MetaPage[];
}

// ---- Get Instagram Business Account for a Page ----

export interface MetaInstagramAccount {
  id: string;
  username: string;
  name: string;
  profile_picture_url: string;
  followers_count: number;
}

export async function getInstagramAccount(
  pageId: string,
  pageAccessToken: string
): Promise<MetaInstagramAccount | null> {
  const res = await fetch(
    `${META_GRAPH_BASE}/${pageId}?fields=instagram_business_account{id,username,name,profile_picture_url,followers_count}&access_token=${pageAccessToken}`
  );
  const data = await res.json();

  if (data.error) {
    console.error("[Meta OAuth] Instagram account error:", data.error);
    return null;
  }

  return (data.instagram_business_account as MetaInstagramAccount) ?? null;
}

// ---- Get user profile ----

export interface MetaUserProfile {
  id: string;
  name: string;
  email?: string;
  picture?: {
    data?: {
      url?: string;
    };
  };
}

export async function getMetaUserProfile(accessToken: string): Promise<MetaUserProfile> {
  const res = await fetch(`${META_GRAPH_BASE}/me?fields=id,name,email,picture.type(large)&access_token=${accessToken}`);
  const data = await res.json();

  if (data.error) {
    console.error("[Meta OAuth] Profile error:", data.error);
    throw new Error(data.error.message ?? "Failed to fetch profile");
  }

  return data as MetaUserProfile;
}
