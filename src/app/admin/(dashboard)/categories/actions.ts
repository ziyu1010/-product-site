"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data/admin/guard";
import { slugify } from "@/lib/utils/format";

export interface CategoryFormState {
  error?: string;
  success?: boolean;
}

export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || "") || name);
  const description = String(formData.get("description") || "").trim() || null;

  if (!name) return { error: "請輸入分類名稱" };
  if (!slug) return { error: "請輸入有效的 Slug" };

  const { count } = await supabase
    .from("categories")
    .select("*", { count: "exact", head: true });

  const { error } = await supabase.from("categories").insert({
    name,
    slug,
    description,
    sort_order: count ?? 0,
  });

  if (error) return { error: error.code === "23505" ? "Slug 已存在" : error.message };

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: true };
}

export async function updateCategoryAction(
  categoryId: string,
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || "") || name);
  const description = String(formData.get("description") || "").trim() || null;

  if (!name) return { error: "請輸入分類名稱" };
  if (!slug) return { error: "請輸入有效的 Slug" };

  const { error } = await supabase
    .from("categories")
    .update({ name, slug, description })
    .eq("id", categoryId);

  if (error) return { error: error.code === "23505" ? "Slug 已存在" : error.message };

  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/products");
  return { success: true };
}

export async function toggleCategoryActiveAction(categoryId: string, isActive: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("categories").update({ is_active: isActive }).eq("id", categoryId);
  revalidatePath("/admin/categories");
  revalidatePath("/");
}

export async function deleteCategoryAction(categoryId: string) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", categoryId);
  revalidatePath("/admin/categories");
  revalidatePath("/");
}

export async function reorderCategoriesAction(orderedIds: string[]) {
  await requireAdmin();
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("categories").update({ sort_order: index }).eq("id", id),
    ),
  );
  revalidatePath("/admin/categories");
  revalidatePath("/");
}
