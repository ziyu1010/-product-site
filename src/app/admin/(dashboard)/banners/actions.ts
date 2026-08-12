"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";
import type { Database } from "@/lib/types/database";

type BannerUpdate = Database["public"]["Tables"]["banners"]["Update"];

export interface BannerFormState {
  error?: string;
  success?: boolean;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

async function uploadBannerImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File,
): Promise<{ url?: string; path?: string; error?: string }> {
  if (!ALLOWED_TYPES.includes(file.type)) return { error: "不支援的圖片格式" };
  if (file.size > MAX_SIZE) return { error: "圖片超過 5MB" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("banner-images")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: "圖片上傳失敗" };

  const { data } = supabase.storage.from("banner-images").getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function createBannerAction(
  _prevState: BannerFormState,
  formData: FormData,
): Promise<BannerFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { error: "請選擇 Banner 圖片" };

  const uploaded = await uploadBannerImage(supabase, file);
  if (uploaded.error || !uploaded.url || !uploaded.path) {
    return { error: uploaded.error ?? "圖片上傳失敗" };
  }

  const { count } = await supabase.from("banners").select("*", { count: "exact", head: true });

  const { error } = await supabase.from("banners").insert({
    title: String(formData.get("title") || "").trim() || null,
    subtitle: String(formData.get("subtitle") || "").trim() || null,
    link_url: String(formData.get("link_url") || "").trim() || null,
    image_url: uploaded.url,
    storage_path: uploaded.path,
    sort_order: count ?? 0,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { success: true };
}

export async function updateBannerAction(
  bannerId: string,
  _prevState: BannerFormState,
  formData: FormData,
): Promise<BannerFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const payload: BannerUpdate = {
    title: String(formData.get("title") || "").trim() || null,
    subtitle: String(formData.get("subtitle") || "").trim() || null,
    link_url: String(formData.get("link_url") || "").trim() || null,
  };

  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadBannerImage(supabase, file);
    if (uploaded.error || !uploaded.url || !uploaded.path) {
      return { error: uploaded.error ?? "圖片上傳失敗" };
    }

    const { data: existing } = await supabase
      .from("banners")
      .select("storage_path")
      .eq("id", bannerId)
      .maybeSingle();

    if (existing?.storage_path) {
      await supabase.storage.from("banner-images").remove([existing.storage_path]);
    }

    payload.image_url = uploaded.url;
    payload.storage_path = uploaded.path;
  }

  const { error } = await supabase.from("banners").update(payload).eq("id", bannerId);
  if (error) return { error: error.message };

  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { success: true };
}

export async function toggleBannerActiveAction(bannerId: string, isActive: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("banners").update({ is_active: isActive }).eq("id", bannerId);
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

export async function deleteBannerAction(bannerId: string) {
  await requireAdmin();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("banners")
    .select("storage_path")
    .eq("id", bannerId)
    .maybeSingle();

  if (existing?.storage_path) {
    await supabase.storage.from("banner-images").remove([existing.storage_path]);
  }

  await supabase.from("banners").delete().eq("id", bannerId);
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

export async function reorderBannersAction(orderedIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("banners").update({ sort_order: index }).eq("id", id),
    ),
  );
  revalidatePath("/admin/banners");
  revalidatePath("/");
}
