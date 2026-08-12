import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Banner } from "@/lib/types/product";

export async function getAllBannersAdmin(): Promise<Banner[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getAllBannersAdmin error", error);
    return [];
  }
  return data ?? [];
}
