// Explicit column list (no `*`) for public-facing product queries.
//
// The `anon` role only has column-level SELECT grants on products excluding
// `cost` (see supabase/migrations/..._core_schema.sql). Postgres rejects a
// wildcard `select *` entirely if the role lacks permission on any column in
// the table, so public queries must enumerate columns instead of using `*`.
// Admin queries (src/lib/data/admin/products.ts) run as `authenticated` and
// can keep using `*`.
export const PUBLIC_PRODUCT_SELECT = `
  id, name, slug, sku, category_id, price, sale_price, stock, safety_stock,
  short_description, description, specs, notes, is_active, is_new, is_hot,
  is_featured, created_at, updated_at,
  category:categories(id, name, slug),
  product_images(*),
  product_variants(*),
  product_tags(tags(id, name, slug))
`;
