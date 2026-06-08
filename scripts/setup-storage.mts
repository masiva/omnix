// Setup script: Create "post-media" public bucket in Supabase Storage
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import { resolve } from "path";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function main() {
  console.log("Creating 'post-media' bucket...");

  // Check if bucket already exists
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    console.error("Error listing buckets:", listError.message);
    process.exit(1);
  }

  const existing = buckets?.find((b) => b.name === "post-media");
  if (existing) {
    console.log("✅ Bucket 'post-media' already exists!");
    return;
  }

  // Create public bucket
  const { data, error } = await supabase.storage.createBucket("post-media", {
    public: true,
    fileSizeLimit: 52428800, // 50MB
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "video/mp4"],
  });

  if (error) {
    console.error("❌ Error creating bucket:", error.message);
    process.exit(1);
  }

  console.log("✅ Bucket 'post-media' created successfully!", data);
}

main();
