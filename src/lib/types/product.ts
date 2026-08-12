import type { Database } from "@/lib/types/database";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type ProductImage = Database["public"]["Tables"]["product_images"]["Row"];
export type ProductVariant = Database["public"]["Tables"]["product_variants"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type Banner = Database["public"]["Tables"]["banners"]["Row"];

export type ProductWithRelations = Product & {
  category: Pick<Category, "id" | "name" | "slug"> | null;
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  tags: Pick<Tag, "id" | "name" | "slug">[];
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export function getStockStatus(product: Pick<Product, "stock" | "safety_stock">): StockStatus {
  if (product.stock <= 0) return "out_of_stock";
  if (product.stock <= product.safety_stock) return "low_stock";
  return "in_stock";
}

export const stockStatusLabel: Record<StockStatus, string> = {
  in_stock: "現貨",
  low_stock: "少量現貨",
  out_of_stock: "售完",
};
