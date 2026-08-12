"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";

export interface VariantFormState {
  error?: string;
  success?: boolean;
}

function toNullableNumber(value: FormDataEntryValue | null): number | null {
  const str = String(value ?? "").trim();
  if (!str) return null;
  const num = Number(str);
  return Number.isFinite(num) ? num : null;
}

export async function createVariantAction(
  productId: string,
  _prevState: VariantFormState,
  formData: FormData,
): Promise<VariantFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請輸入選項名稱" };

  const { count } = await supabase
    .from("product_variants")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  const { error } = await supabase.from("product_variants").insert({
    product_id: productId,
    name,
    sku: String(formData.get("sku") || "").trim() || null,
    price: toNullableNumber(formData.get("price")),
    stock: Math.max(0, Number(formData.get("stock")) || 0),
    sort_order: count ?? 0,
  });

  if (error) return { error: error.code === "23505" ? "SKU 已存在" : error.message };

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
  return { success: true };
}

export async function updateVariantAction(
  variantId: string,
  productId: string,
  _prevState: VariantFormState,
  formData: FormData,
): Promise<VariantFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請輸入選項名稱" };

  const { error } = await supabase
    .from("product_variants")
    .update({
      name,
      sku: String(formData.get("sku") || "").trim() || null,
      price: toNullableNumber(formData.get("price")),
      stock: Math.max(0, Number(formData.get("stock")) || 0),
    })
    .eq("id", variantId);

  if (error) return { error: error.code === "23505" ? "SKU 已存在" : error.message };

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
  return { success: true };
}

export async function toggleVariantActiveAction(
  variantId: string,
  productId: string,
  isActive: boolean,
) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("product_variants").update({ is_active: isActive }).eq("id", variantId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
}

export async function deleteVariantAction(variantId: string, productId: string) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("product_variants").delete().eq("id", variantId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
}

export async function reorderVariantsAction(productId: string, orderedIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("product_variants").update({ sort_order: index }).eq("id", id),
    ),
  );
  revalidatePath(`/admin/products/${productId}`);
}
