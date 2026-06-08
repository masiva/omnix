import { createClient } from "@/lib/supabase/server";

const BUCKET = "post-media";
const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "video/mp4"];

export interface UploadResult {
  url: string;
  path: string;
}

export async function uploadMedia(
  file: File,
  orgId: string,
  brandId: string
): Promise<UploadResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Desteklenmeyen dosya tipi: ${file.type}. Kabul edilen: JPG, PNG, MP4`);
  }
  if (file.size > MAX_SIZE) {
    throw new Error(`Dosya boyutu çok büyük. Maksimum: 10MB`);
  }

  const supabase = await createClient();
  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${orgId}/${brandId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("[Storage] Upload error:", error);
    throw new Error(`Dosya yüklenemedi: ${error.message}`);
  }

  const { data: urlData } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(data.path);

  return {
    url: urlData.publicUrl,
    path: data.path,
  };
}

export async function deleteMedia(path: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) {
    console.error("[Storage] Delete error:", error);
  }
}
