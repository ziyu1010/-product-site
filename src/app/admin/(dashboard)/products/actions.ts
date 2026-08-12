"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";
import { slugify } from "@/lib/utils/format";
import type { ProductSpec } from "@/lib/types/database";

export interface ProductFormState {
  error?: string;
  id?: string;
}

function toNullableString(value: FormDataEntryValue | null): string | null {
  const str = String(value ?? "").trim();
  return str ? str : null;
}

function toNullableNumber(value: FormDataEntryValue | null): number | null {
  const str = String(value ?? "").trim();
  if (!str) return null;
  const num = Number(str);
  return Number.isFinite(num) ? num : null;
}

export async function saveProductAction(
  productId: string | null,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || "") || name);
  if (!name) return { error: "請輸入商品名稱" };
  if (!slug) return { error: "請輸入有效的 Slug" };

  const price = toNullableNumber(formData.get("price"));
  if (price == null || price < 0) return { error: "請輸入有效售價" };

  const salePrice = toNullableNumber(formData.get("sale_price"));
  if (salePrice != null && salePrice > price) return { error: "優惠價不可高於原價" };

  let specs: ProductSpec[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("specs_json") || "[]"));
    if (Array.isArray(parsed)) {
      specs = parsed
        .filter(
          (s): s is ProductSpec =>
            typeof s?.label === "string" && typeof s?.value === "string",
        )
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value);
    }
  } catch {
    // ignore malformed specs JSON, fall back to empty list
  }

  const payload = {
    name,
    slug,
    sku: toNullableString(formData.get("sku")),
    category_id: toNullableString(formData.get("category_id")),
    price,
    sale_price: salePrice,
    cost: toNullableNumber(formData.get("cost")),
    stock: Math.max(0, Number(formData.get("stock")) || 0),
    safety_stock: Math.max(0, Number(formData.get("safety_stock")) || 0),
    short_description: toNullableString(formData.get("short_description")),
    description: toNullableString(formData.get("description")),
    specs,
    notes: toNullableString(formData.get("notes")),
    is_active: formData.get("is_active") === "on",
    is_new: formData.get("is_new") === "on",
    is_hot: formData.get("is_hot") === "on",
    is_featured: formData.get("is_featured") === "on",
  };

  let id = productId;
  if (id) {
    const { error } = await supabase.from("products").update(payload).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("id")
      .single();
    if (error) return { error: error.message };
    id = data.id;
  }

  const tagNames = String(formData.get("tags") || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const tagIds: string[] = [];
  for (const tagName of tagNames) {
    const tagSlug = slugify(tagName);
    if (!tagSlug) continue;
    const { data: existingTag } = await supabase
      .from("tags")
      .select("id")
      .eq("slug", tagSlug)
      .maybeSingle();

    if (existingTag) {
      tagIds.push(existingTag.id);
    } else {
      const { data: createdTag } = await supabase
        .from("tags")
        .insert({ name: tagName, slug: tagSlug })
        .select("id")
        .single();
      if (createdTag) tagIds.push(createdTag.id);
    }
  }

  await supabase.from("product_tags").delete().eq("product_id", id);
  if (tagIds.length > 0) {
    await supabase
      .from("product_tags")
      .insert(tagIds.map((tagId) => ({ product_id: id!, tag_id: tagId })));
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/products");
  revalidatePath("/");

  return { id };
}

export async function toggleProductActiveAction(productId: string, isActive: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("products").update({ is_active: isActive }).eq("id", productId);
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function deleteProductAction(productId: string) {
  await requireAdmin();
  const supabase = await createClient();

  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", productId);

  if (images && images.length > 0) {
    await supabase.storage.from("product-images").remove(images.map((i) => i.storage_path));
  }

  await supabase.from("products").delete().eq("id", productId);

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function bulkDeleteProductsAction(productIds: string[]) {
  if (productIds.length === 0) return;
  await requireAdmin();
  const supabase = await createClient();

  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .in("product_id", productIds);

  if (images && images.length > 0) {
    await supabase.storage.from("product-images").remove(images.map((i) => i.storage_path));
  }

  await supabase.from("products").delete().in("id", productIds);

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}
