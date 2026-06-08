// ============================================
// OmniX — Prisma Seed Data
// Kullanım: npx prisma db seed
// ============================================

import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log("🌱 Seeding database...");

  // 1. Test User (Supabase auth.users'da ID'si olmalı)
  const testUserId = "00000000-0000-0000-0000-000000000001";

  const user = await prisma.user.upsert({
    where: { id: testUserId },
    update: {},
    create: {
      id: testUserId,
      email: "eren@omnix.dev",
      name: "Eren",
    },
  });
  console.log(`  ✅ User: ${user.name} (${user.email})`);

  // 2. Organization
  const org = await prisma.organization.upsert({
    where: { slug: "acme-ajans" },
    update: {},
    create: {
      name: "Acme Ajans",
      slug: "acme-ajans",
      plan: "pro",
      members: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });
  console.log(`  ✅ Organization: ${org.name}`);

  // 3. Brands
  const brands = await Promise.all([
    prisma.brand.upsert({
      where: { orgId_slug: { orgId: org.id, slug: "acme-corp" } },
      update: {},
      create: {
        orgId: org.id,
        name: "Acme Corp",
        slug: "acme-corp",
        color: "#7c3aed",
      },
    }),
    prisma.brand.upsert({
      where: { orgId_slug: { orgId: org.id, slug: "techstart" } },
      update: {},
      create: {
        orgId: org.id,
        name: "TechStart",
        slug: "techstart",
        color: "#06b6d4",
      },
    }),
    prisma.brand.upsert({
      where: { orgId_slug: { orgId: org.id, slug: "greenleaf" } },
      update: {},
      create: {
        orgId: org.id,
        name: "GreenLeaf",
        slug: "greenleaf",
        color: "#10b981",
      },
    }),
  ]);
  console.log(`  ✅ Brands: ${brands.map((b) => b.name).join(", ")}`);

  // 4. Social Accounts
  const socialAccounts = await Promise.all([
    prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "INSTAGRAM",
          platformUserId: "ig_acme_001",
        },
      },
      update: {},
      create: {
        orgId: org.id,
        brandId: brands[0]!.id,
        platform: "INSTAGRAM",
        platformUserId: "ig_acme_001",
        username: "@acme",
        displayName: "Acme Corp",
        followerCount: 24500,
      },
    }),
    prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "FACEBOOK",
          platformUserId: "fb_acme_001",
        },
      },
      update: {},
      create: {
        orgId: org.id,
        brandId: brands[0]!.id,
        platform: "FACEBOOK",
        platformUserId: "fb_acme_001",
        username: "AcmeCorp",
        displayName: "Acme Corp",
        followerCount: 18200,
      },
    }),
    prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "LINKEDIN",
          platformUserId: "li_acme_001",
        },
      },
      update: {},
      create: {
        orgId: org.id,
        brandId: brands[0]!.id,
        platform: "LINKEDIN",
        platformUserId: "li_acme_001",
        username: "acme-corp",
        displayName: "Acme Corp",
        followerCount: 5800,
      },
    }),
    prisma.socialAccount.upsert({
      where: {
        platform_platformUserId: {
          platform: "INSTAGRAM",
          platformUserId: "ig_techstart_001",
        },
      },
      update: {},
      create: {
        orgId: org.id,
        brandId: brands[1]!.id,
        platform: "INSTAGRAM",
        platformUserId: "ig_techstart_001",
        username: "@techstart",
        displayName: "TechStart",
        followerCount: 12400,
      },
    }),
  ]);
  console.log(
    `  ✅ Social Accounts: ${socialAccounts.map((s) => `${s.platform}:${s.username}`).join(", ")}`
  );

  // 5. Sample Posts
  const posts = await Promise.all([
    prisma.post.create({
      data: {
        orgId: org.id,
        brandId: brands[0]!.id,
        socialAccountId: socialAccounts[0]!.id,
        authorId: user.id,
        platform: "INSTAGRAM",
        status: "PUBLISHED",
        content:
          "Yeni ürünümüzü duyurmaktan heyecan duyuyoruz! 🚀 #AcmeCorp #Yenilik",
        publishedAt: new Date("2026-05-25T10:00:00Z"),
      },
    }),
    prisma.post.create({
      data: {
        orgId: org.id,
        brandId: brands[0]!.id,
        authorId: user.id,
        status: "SCHEDULED",
        content:
          "Bu hafta sizin için harika içerikler hazırladık! Takipte kalın 👀",
        scheduledAt: new Date("2026-05-30T14:00:00Z"),
      },
    }),
    prisma.post.create({
      data: {
        orgId: org.id,
        brandId: brands[0]!.id,
        authorId: user.id,
        status: "DRAFT",
        content: "Taslak gönderi — henüz düzenleniyor...",
      },
    }),
  ]);
  console.log(`  ✅ Posts: ${posts.length} gönderi oluşturuldu`);

  console.log("\n🎉 Seed tamamlandı!");
}

main()
  .catch((e) => {
    console.error("❌ Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
