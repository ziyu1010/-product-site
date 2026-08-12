import { createClient } from "@/lib/supabase/server";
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

export interface ProductListFilters {
  q?: string;
  categorySlug?: string;
  tagSlug?: string;
  flag?: "new" | "hot" | "featured" | "sale";
  sort?: "newest" | "price_asc" | "price_desc";
  page?: number;
  pageSize?: number;
}

export async function getProducts(filters: ProductListFilters = {}) {
  const supabase = await createClient();
  const { q, categorySlug, tagSlug, flag, sort = "newest", page = 1, pageSize = 12 } = filters;

  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("is_active", true);

  if (q) {
    query = query.ilike("name", `%${q}%`);
  }

  if (flag === "new") query = query.eq("is_new", true);
  if (flag === "hot") query = query.eq("is_hot", true);
  if (flag === "featured") query = query.eq("is_featured", true);
  if (flag === "sale") query = query.not("sale_price", "is", null);

  if (categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .maybeSingle();
    query = query.eq("category_id", category?.id ?? "00000000-0000-0000-0000-000000000000");
  }

  if (tagSlug) {
    const { data: tag } = await supabase.from("tags").select("id").eq("slug", tagSlug).maybeSingle();
    const { data: productIds } = await supabase
      .from("product_tags")
      .select("product_id")
      .eq("tag_id", tag?.id ?? "00000000-0000-0000-0000-000000000000");
    query = query.in(
      "id",
      (productIds ?? []).map((p) => p.product_id).concat("00000000-0000-0000-0000-000000000000"),
    );
  }

  switch (sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error("getProducts error", error);
    return { products: [], count: 0 };
  }

  return {
    products: (data ?? []).map((row) => normalizeProduct(row as unknown as RawProduct)),
    count: count ?? 0,
  };
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("getProductBySlug error", error);
    return null;
  }
  if (!data) return null;
  return normalizeProduct(data as unknown as RawProduct);
}

export async function getRelatedProducts(
  product: Pick<ProductWithRelations, "id" | "category_id">,
  limit = 4,
): Promise<ProductWithRelations[]> {
  if (!product.category_id) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(limit);

  if (error) {
    console.error("getRelatedProducts error", error);
    return [];
  }
  return (data ?? []).map((row) => normalizeProduct(row as unknown as RawProduct));
}

export async function getProductSection(
  flag: "new" | "hot" | "featured" | "sale",
  limit = 8,
): Promise<ProductWithRelations[]> {
  const { products } = await getProducts({ flag, pageSize: limit });
  return products;
}
