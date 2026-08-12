import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ProductWithRelations } from "@/lib/types/product";

const PRODUCT_SELECT = `
  *,
  category:categories(id, name, slug),
  product_images(*),
  product_variants(*),
  product_tags(tags(id, name, slug))
`;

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
    product_variants: [...(row.product_variants ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
  };
}

export async function getAdminProductById(id: string): Promise<ProductWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return normalizeProduct(data as unknown as RawProduct);
}

export interface AdminProductListFilters {
  q?: string;
  categorySlug?: string;
  page?: number;
  pageSize?: number;
}

export async function getAdminProducts(filters: AdminProductListFilters = {}) {
  const supabase = await createClient();
  const { q, categorySlug, page = 1, pageSize = 20 } = filters;

  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("name", `%${q}%`);

  if (categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .maybeSingle();
    query = query.eq("category_id", category?.id ?? "00000000-0000-0000-0000-000000000000");
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.error("getAdminProducts error", error);
    return { products: [], count: 0 };
  }

  return {
    products: (data ?? []).map((row) => normalizeProduct(row as unknown as RawProduct)),
    count: count ?? 0,
  };
}
