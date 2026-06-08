import type { Platform } from "@/generated/prisma/client";

export interface FollowerDataPoint {
  date: string;
  count: number;
}

export interface EngagementData {
  posts: number;
  reels: number;
  stories: number;
}

export interface TopPostItem {
  title: string;
  date: string;
  likes: number;
  type: "POST" | "REEL" | "STORY";
}

// Helper to seed/simulate deterministic pseudo-random values based on string keys
function getSeededRandom(seedStr: string): () => number {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  return function() {
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function generateMockFollowerData(platform: Platform, days = 30, baseFollowers = 1247): FollowerDataPoint[] {
  const random = getSeededRandom(platform + baseFollowers);
  const data: FollowerDataPoint[] = [];
  
  // Decide growth trend based on platform
  let growthTrend = 32; // Default weekly growth
  if (platform === "TIKTOK") growthTrend = 284;
  if (platform === "TWITTER") growthTrend = 142;
  if (platform === "FACEBOOK") growthTrend = -5;
  if (platform === "LINKEDIN") growthTrend = 12;

  let currentCount = baseFollowers - Math.floor((growthTrend / 7) * days);
  
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);

    // Daily growth variance
    const dailyGrowth = Math.floor(random() * (growthTrend / 3)) + Math.floor(growthTrend / 15);
    currentCount += dailyGrowth;

    data.push({
      date: dateStr,
      count: currentCount,
    });
  }

  // Ensure last element matches current follower count exactly
  if (data.length > 0) {
    const lastItem = data[data.length - 1];
    if (lastItem) {
      lastItem.count = baseFollowers;
    }
  }

  return data;
}

export function generateMockEngagement(platform: Platform): EngagementData {
  // Return post vs reels vs stories percentage ratios
  if (platform === "INSTAGRAM") {
    return { posts: 45, reels: 35, stories: 20 };
  }
  if (platform === "FACEBOOK") {
    return { posts: 75, reels: 15, stories: 10 };
  }
  if (platform === "TWITTER") {
    return { posts: 80, reels: 20, stories: 0 };
  }
  if (platform === "LINKEDIN") {
    return { posts: 80, reels: 15, stories: 5 };
  }
  if (platform === "TIKTOK") {
    return { posts: 0, reels: 85, stories: 15 };
  }
  return { posts: 50, reels: 30, stories: 20 };
}

export function generateMockTopPosts(platform: Platform): TopPostItem[] {
  const random = getSeededRandom(platform);
  
  const titles: Record<Platform, string[]> = {
    INSTAGRAM: [
      "OmniX ile sosyal medyada zaman tasarrufu yapın! 🚀",
      "Kreatif süreçleri hızlandıracak 5 ipucu 🎨",
      "Haftalık reels analizlerimiz yayında 📊",
      "Ekip kahvesi olmadan asla! ☕️",
    ],
    FACEBOOK: [
      "Yeni entegrasyonlarımızı inceleyin 💻",
      "Müşteri memnuniyetini artırmanın 3 yolu 🌟",
      "OmniX topluluğu büyüyor! 🤝",
      "Haftalık canlı yayınımıza davetlisiniz 🎙️",
    ],
    TWITTER: [
      "Sosyal medya yönetiminde en sık yapılan 5 hata (Thread) 🧵",
      "OmniX v1.0 resmen yayında! 🎉",
      "Otomasyon sistemimiz hakkında ne düşünüyorsunuz? 👇",
      "SaaS dünyasından güncel haberler 📰",
    ],
    LINKEDIN: [
      "B2B pazarlamasında OmniX kullanımı üzerine vaka analizi 📈",
      "Ekibimize katılan yeni çalışma arkadaşlarımız! 🏢",
      "Liderlik ve ekip yönetiminde verimlilik prensipleri 💡",
      "SaaS girişimcilerine tavsiyeler 🔑",
    ],
    TIKTOK: [
      "Bunu bilseydiniz sosyal medyanız uçardı! 😱",
      "Ofiste sıradan bir gün 🎬",
      "OmniX ile 30 saniyede gönderi zamanlama ⏳",
      "Yeni trend akımını denedik! 🕺",
    ],
    YOUTUBE: [
      "Yeni YouTube videomuzu izlediniz mi? 🎥",
      "Kanalımıza abone olmayı unutmayın! 🔔",
      "Youtube Shorts ile büyüme taktikleri 📈",
    ],
    PINTEREST: [
      "Yeni pano tasarımlarımız yayında 📌",
      "Fikir pinlerimiz ile ilham alın 💡",
      "Pinterest SEO rehberi 🔍",
    ],
  };

  const selectedTitles = titles[platform];
  const posts: TopPostItem[] = [];

  for (let i = 0; i < 4; i++) {
    const d = new Date();
    d.setDate(d.getDate() - (i * 3 + 1));
    const dateStr = d.toISOString().substring(0, 10);
    const likes = Math.floor(random() * 450) + (platform === "TIKTOK" ? 500 : 30);

    // Filter post type compatibility
    let type: "POST" | "REEL" | "STORY" = "POST";
    if (platform === "TIKTOK") {
      type = random() > 0.15 ? "REEL" : "STORY";
    } else if (platform === "TWITTER") {
      type = "POST";
    } else {
      const roll = random();
      type = roll > 0.6 ? "POST" : roll > 0.25 ? "REEL" : "STORY";
    }

    const fallBackTitle = `Gönderi #${i + 1}`;
    const selectedTitle = selectedTitles[i % selectedTitles.length] || fallBackTitle;

    posts.push({
      title: selectedTitle,
      date: dateStr,
      likes,
      type,
    });
  }

  return posts;
}
