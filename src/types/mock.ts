export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  color: string;
  logo: string | null;
  socialAccountCount: number;
  postCount: number;
  engagementChange: number;
}

export interface SocialAccount {
  id: string;
  platform: Platform;
  username: string;
  connected: boolean;
}

export type Platform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "tiktok"
  | "twitter"
  | "youtube"
  | "pinterest"
  | "threads";

export interface NavItem {
  label: string;
  href: string;
  iconName: string;
  badge?: number;
}

// ---- Mock Data ----

export const MOCK_USER: User = {
  id: "usr_1",
  name: "Eren",
  email: "eren@omnix.dev",
  avatar: null,
};

export const MOCK_BRANDS: Brand[] = [
  {
    id: "brand_1",
    name: "Acme Corp",
    slug: "acme-corp",
    color: "#7c3aed",
    logo: null,
    socialAccountCount: 4,
    postCount: 12,
    engagementChange: 23.5,
  },
  {
    id: "brand_2",
    name: "TechStart",
    slug: "techstart",
    color: "#06b6d4",
    logo: null,
    socialAccountCount: 3,
    postCount: 5,
    engagementChange: 8.2,
  },
  {
    id: "brand_3",
    name: "GreenLeaf",
    slug: "greenleaf",
    color: "#10b981",
    logo: null,
    socialAccountCount: 2,
    postCount: 0,
    engagementChange: 0,
  },
];

export const MOCK_SOCIAL_ACCOUNTS: SocialAccount[] = [
  { id: "sa_1", platform: "instagram", username: "@acme", connected: true },
  { id: "sa_2", platform: "facebook", username: "AcmeCorp", connected: true },
];

export function getPlatformDisplayName(platform: Platform): string {
  const names: Record<Platform, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    linkedin: "LinkedIn",
    tiktok: "TikTok",
    twitter: "X (Twitter)",
    youtube: "YouTube",
    pinterest: "Pinterest",
    threads: "Threads",
  };
  return names[platform];
}
