import { PackageOpen } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProductWithRelations } from "@/lib/types/product";

export function ProductGrid({ products }: { products: ProductWithRelations[] }) {
  if (products.length === 0) {
    return <EmptyState icon={PackageOpen} title="目前尚無商品" />;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
