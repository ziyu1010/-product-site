"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/site/ProductGrid";
import { useFavoriteIds } from "@/lib/hooks/useFavorites";
import { pruneFavorites } from "@/lib/stores/favorites";
import { getProductsByIds } from "@/lib/data/products-client";
import type { ProductWithRelations } from "@/lib/types/product";

export default function FavoritesPage() {
  const favoriteIds = useFavoriteIds();
  const [products, setProducts] = useState<ProductWithRelations[]>([]);

  useEffect(() => {
    let active = true;
    getProductsByIds(favoriteIds).then((result) => {
      if (!active) return;
      setProducts(result);
      // Drop favorites whose product was unpublished/deleted since it was saved.
      pruneFavorites(result.map((p) => p.id));
    });
    return () => {
      active = false;
    };
  }, [favoriteIds]);

  return (
    <Container className="py-6">
      <h1 className="mb-4 text-xl font-semibold text-foreground">我的收藏</h1>
      {favoriteIds.length === 0 ? (
        <EmptyState icon={Heart} title="尚未收藏任何商品" />
      ) : (
        <ProductGrid products={products} />
      )}
    </Container>
  );
}
