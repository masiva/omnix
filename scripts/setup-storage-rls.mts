import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import { resolve } from "path";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function main() {
  const policies = [
    {
      name: "Allow public uploads",
      sql: `CREATE POLICY "Allow public uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'post-media');`,
    },
    {
      name: "Allow public reads",
      sql: `CREATE POLICY "Allow public reads" ON storage.objects FOR SELECT USING (bucket_id = 'post-media');`,
    },
    {
      name: "Allow public deletes",
      sql: `CREATE POLICY "Allow public deletes" ON storage.objects FOR DELETE USING (bucket_id = 'post-media');`,
    },
    {
      name: "Allow public updates",
      sql: `CREATE POLICY "Allow public updates" ON storage.objects FOR UPDATE USING (bucket_id = 'post-media');`,
    },
  ];

  for (const p of policies) {
    console.log(`Creating: ${p.name}...`);
    const { error } = await supabase.rpc("exec_sql", { query: p.sql }).maybeSingle();
    // rpc might not exist, try raw sql via REST
    if (error) {
      // Try direct SQL via pg
      const res = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: p.sql }),
      });
      if (!res.ok) {
        // Fallback: use supabase-js SQL
        console.log(`  ⚠ RPC not available, trying alternative...`);
      }
    }
  }

  // Direct approach: use the management API or just run via psql-like
  // Best approach: use fetch to the SQL endpoint
  console.log("\n--- Running SQL directly via Supabase SQL API ---");

  const sql = `
    DO $$
    BEGIN
      -- Drop existing policies if they exist (idempotent)
      DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
      DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
      DROP POLICY IF EXISTS "Allow public deletes" ON storage.objects;
      DROP POLICY IF EXISTS "Allow public updates" ON storage.objects;

      -- Create policies
      CREATE POLICY "Allow public uploads" ON storage.objects
        FOR INSERT WITH CHECK (bucket_id = 'post-media');

      CREATE POLICY "Allow public reads" ON storage.objects
        FOR SELECT USING (bucket_id = 'post-media');

      CREATE POLICY "Allow public deletes" ON storage.objects
        FOR DELETE USING (bucket_id = 'post-media');

      CREATE POLICY "Allow public updates" ON storage.objects
        FOR UPDATE USING (bucket_id = 'post-media');
    END $$;
  `;

  // Use the Supabase SQL API (requires service role)
  const res = await fetch(`${supabaseUrl}/pg`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      "x-supabase-info": "storage-rls-setup",
    },
    body: JSON.stringify({ query: sql }),
  });

  if (res.ok) {
    console.log("✅ All storage policies created successfully!");
  } else {
    const text = await res.text();
    console.log(`Status: ${res.status}`);
    console.log("Response:", text);
    console.log("\n⚠ Otomatik çalışmadıysa, aşağıdaki SQL'i Supabase Dashboard → SQL Editor'da çalıştırın:\n");
    console.log(sql);
  }
}

main();
