// ============================================
// OmniX — Prisma Config
// Prisma CLI (migrate, db push, studio) bu dosyayı kullanır
// ============================================
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // DIRECT_URL: migration ve studio için (port 5432, pgbouncer yok)
    // DATABASE_URL: pgbouncer üzerinden (port 6543) — fallback
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
