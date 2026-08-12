import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types/product";

export async function getAllCategoriesAdmin(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getAllCategoriesAdmin error", error);
    return [];
  }
  return data ?? [];
}
