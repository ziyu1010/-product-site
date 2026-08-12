import { createClient } from "@/lib/supabase/client";
import { PUBLIC_PRODUCT_SELECT as PRODUCT_SELECT } from "@/lib/data/product-select";
import type { ProductWithRelations } from "@/lib/types/product";

interface RawProduct extends Record<string, unknown> {
  product_tags: { tags: { id: string; name: string; slug: string } | null }[];
  product_images: ProductWithRelations["product_images"];
  product_variants: ProductWithRelations["product_variants"];
  category: ProductWithRelations["category"];
}

function normalizeProduct(row: RawProduct): ProductWithRelations {
  const { product_tags, ...rest } = row;
  return {
    ...(rest as unknown as ProductWithRelations),
    tags: (product_tags ?? [])
      .map((pt) => pt.tags)
      .filter((tag): tag is { id: string; name: string; slug: string } => tag != null),
    product_images: [...(row.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
    product_variants: (row.product_variants ?? [])
      .filter((v) => v.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function getProductsByIds(ids: string[]): Promise<ProductWithRelations[]> {
  if (ids.length === 0) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .in("id", ids)
    .eq("is_active", true);

  if (error) {
    console.error("getProductsByIds error", error);
    return [];
  }
  return (data ?? []).map((row) => normalizeProduct(row as unknown as RawProduct));
}
