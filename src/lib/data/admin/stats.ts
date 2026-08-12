import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalCategories: number;
}

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = await createClient();

  const [{ count: totalProducts }, { count: activeProducts }, { count: totalCategories }, { data: stockRows }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("products").select("stock, safety_stock"),
    ]);

  const rows = stockRows ?? [];
  const lowStockCount = rows.filter((p) => p.stock > 0 && p.stock <= p.safety_stock).length;
  const outOfStockCount = rows.filter((p) => p.stock <= 0).length;

  return {
    totalProducts: totalProducts ?? 0,
    activeProducts: activeProducts ?? 0,
    lowStockCount,
    outOfStockCount,
    totalCategories: totalCategories ?? 0,
  };
}
