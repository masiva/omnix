import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seedDevUser(): Promise<void> {
  // Supabase Auth'daki kullanıcıları bul
  // Supabase JS client ile auth.admin.listUsers() kullanamayız (server-side)
  // Ama Supabase Auth tablosunda kullanıcı var, Prisma tablosunda yok
  // Basit çözüm: auth.users tablosundan ID'yi oku

  try {
    const result = await pool.query(
      "SELECT id, email, raw_user_meta_data FROM auth.users LIMIT 5"
    );

    if (result.rows.length === 0) {
      console.log("❌ Supabase Auth'da hiç kullanıcı yok. Önce /register'dan kayıt ol.");
      return;
    }

    console.log(`Found ${result.rows.length} Supabase Auth user(s):`);

    for (const authUser of result.rows) {
      const userId = authUser.id;
      const email = authUser.email;
      const name = authUser.raw_user_meta_data?.name ?? "Kullanıcı";
      const orgName = authUser.raw_user_meta_data?.organization_name ?? "Organizasyonum";

      console.log(`  - ${name} (${email})`);

      // Prisma'da zaten var mı?
      const existing = await prisma.user.findUnique({ where: { id: userId } });
      if (existing) {
        console.log(`    ✅ Prisma'da zaten var, atlanıyor.`);
        continue;
      }

      // Org slug
      let orgSlug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const existingOrg = await prisma.organization.findUnique({ where: { slug: orgSlug } });
      if (existingOrg) {
        orgSlug = `${orgSlug}-${Date.now().toString(36)}`;
      }

      // Transaction: Org + User + Membership
      await prisma.$transaction(async (tx) => {
        const org = await tx.organization.create({
          data: { name: orgName, slug: orgSlug },
        });

        await tx.user.create({
          data: { id: userId, email, name },
        });

        await tx.membership.create({
          data: { orgId: org.id, userId, role: "OWNER" },
        });

        console.log(`    ✅ Oluşturuldu: Org "${orgName}" + User "${name}" + Membership`);
      });
    }

    console.log("\n🎉 Seed tamamlandı!");
  } catch (err) {
    console.error("❌ Hata:", err);
  } finally {
    await pool.end();
  }
}

seedDevUser();
