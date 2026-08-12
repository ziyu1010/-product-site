"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
const MAX_SIZE = 2 * 1024 * 1024;

export async function uploadLogoAction(formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "請選擇圖片檔案" };
  if (!ALLOWED_TYPES.includes(file.type)) return { error: "不支援的檔案格式" };
  if (file.size > MAX_SIZE) return { error: "檔案超過 2MB" };

  const { data: existing } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "logo_storage_path")
    .maybeSingle();
  const previousPath = typeof existing?.value === "string" ? existing.value : null;

  const ext = file.name.split(".").pop() || "png";
  const path = `branding/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) return { error: "上傳失敗" };

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);

  await supabase
    .from("site_settings")
    .upsert([{ key: "logo_url", value: data.publicUrl }], { onConflict: "key" });
  await supabase
    .from("site_settings")
    .upsert([{ key: "logo_storage_path", value: path }], { onConflict: "key" });

  if (previousPath) {
    await supabase.storage.from("product-images").remove([previousPath]);
  }

  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
  return { url: data.publicUrl };
}

export async function removeLogoAction() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "logo_storage_path")
    .maybeSingle();
  const previousPath = typeof existing?.value === "string" ? existing.value : null;

  if (previousPath) {
    await supabase.storage.from("product-images").remove([previousPath]);
  }

  await supabase.from("site_settings").delete().eq("key", "logo_url");
  await supabase.from("site_settings").delete().eq("key", "logo_storage_path");

  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
}
