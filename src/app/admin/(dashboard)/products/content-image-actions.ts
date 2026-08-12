"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

/**
 * Uploads an image embedded inside a product's rich-text description (not a
 * gallery photo, so it isn't tied to product_images / a specific product_id —
 * needed since this can run before a new product has been saved yet).
 */
export async function uploadContentImageAction(formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "請選擇圖片檔案" };
  if (!ALLOWED_TYPES.includes(file.type)) return { error: "不支援的檔案格式" };
  if (file.size > MAX_SIZE) return { error: "檔案超過 5MB" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `content/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) return { error: "上傳失敗" };

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return { url: data.publicUrl };
}
