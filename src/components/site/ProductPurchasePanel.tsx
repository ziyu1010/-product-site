"use client";

import { useState } from "react";
import { PriceTag } from "@/components/ui/PriceTag";
import { StockBadge } from "@/components/ui/StockBadge";
import { AddToInquiryButton } from "@/components/site/AddToInquiryButton";
import { ShareButton } from "@/components/site/ShareButton";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { cn } from "@/lib/utils/cn";
import type { ProductWithRelations } from "@/lib/types/product";

export function ProductPurchasePanel({
  product,
  productUrl,
}: {
  product: ProductWithRelations;
  productUrl: string;
}) {
  const variants = product.product_variants;
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    variants[0]?.id ?? null,
  );
  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? null;

  const effectivePrice = selectedVariant?.price ?? product.price;
  const effectiveSalePrice = selectedVariant?.price != null ? null : product.sale_price;
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;

  return (
    <div>
      {variants.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-foreground">選擇款式</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const isSelected = variant.id === selectedVariantId;
              const isOut = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={isOut}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={cn(
                    "rounded-md border px-3.5 py-1.5 text-sm transition",
                    isSelected
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-surface text-foreground hover:bg-surface-muted",
                    isOut && "cursor-not-allowed opacity-40 line-through",
                  )}
                >
                  {variant.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <PriceTag price={effectivePrice} salePrice={effectiveSalePrice} size="lg" />
        <StockBadge product={{ stock: effectiveStock, safety_stock: product.safety_stock }} />
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <AddToInquiryButton product={product} selectedVariant={selectedVariant} />
        <div className="flex gap-2">
          <ShareButton title={product.name} url={productUrl} />
          <FavoriteButton productId={product.id} className="h-12 w-12 border border-border" />
        </div>
      </div>
    </div>
  );
}
