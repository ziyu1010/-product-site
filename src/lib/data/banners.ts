import { createClient } from "@/lib/supabase/server";
import type { Banner } from "@/lib/types/product";

export async function getActiveBanners(): Promise<Banner[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${nowIso}`)
    .or(`ends_at.is.null,ends_at.gte.${nowIso}`)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getActiveBanners error", error);
    return [];
  }
  return data ?? [];
}
