"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

export async function uploadProductImagesAction(productId: string, formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();

  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: "請選擇圖片檔案" };

  const { data: existing } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1);
  let nextSortOrder = (existing?.[0]?.sort_order ?? -1) + 1;

  const { count: coverCount } = await supabase
    .from("product_images")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId)
    .eq("is_cover", true);
  let hasCover = (coverCount ?? 0) > 0;

  const errors: string[] = [];

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      errors.push(`${file.name}：不支援的檔案格式`);
      continue;
    }
    if (file.size > MAX_SIZE) {
      errors.push(`${file.name}：檔案超過 5MB`);
      continue;
    }

    const ext = file.name.split(".").pop() || "jpg";
    const path = `${productId}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      errors.push(`${file.name}：上傳失敗`);
      continue;
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);

    await supabase.from("product_images").insert({
      product_id: productId,
      url: publicUrlData.publicUrl,
      storage_path: path,
      is_cover: !hasCover,
      sort_order: nextSortOrder,
    });

    hasCover = true;
    nextSortOrder += 1;
  }

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");

  return errors.length > 0 ? { error: errors.join("; ") } : { success: true };
}

export async function setCoverImageAction(productId: string, imageId: string) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("product_images").update({ is_cover: false }).eq("product_id", productId);
  await supabase.from("product_images").update({ is_cover: true }).eq("id", imageId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
}

export async function deleteProductImageAction(
  productId: string,
  imageId: string,
  storagePath: string,
) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.storage.from("product-images").remove([storagePath]);
  await supabase.from("product_images").delete().eq("id", imageId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
}

export async function reorderProductImagesAction(productId: string, orderedIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("product_images").update({ sort_order: index }).eq("id", id),
    ),
  );
  revalidatePath(`/admin/products/${productId}`);
}
