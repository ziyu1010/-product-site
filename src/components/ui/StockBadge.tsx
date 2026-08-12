import { Badge } from "@/components/ui/Badge";
import { getStockStatus, stockStatusLabel, type Product } from "@/lib/types/product";

export function StockBadge({ product }: { product: Pick<Product, "stock" | "safety_stock"> }) {
  const status = getStockStatus(product);
  return <Badge variant={status}>{stockStatusLabel[status]}</Badge>;
}
