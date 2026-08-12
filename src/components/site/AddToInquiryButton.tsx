"use client";

import { useState } from "react";
import { MessageSquareText, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { addToInquiry } from "@/lib/stores/inquiry";
import type { ProductWithRelations, ProductVariant } from "@/lib/types/product";

export function AddToInquiryButton({
  product,
  selectedVariant = null,
}: {
  product: ProductWithRelations;
  selectedVariant?: ProductVariant | null;
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;
  const disabled = effectiveStock <= 0;

  function handleAdd() {
    const cover =
      product.product_images.find((img) => img.is_cover) ?? product.product_images[0];
    addToInquiry(
      {
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        variantName: selectedVariant?.name ?? null,
        name: product.name,
        slug: product.slug,
        sku: selectedVariant?.sku ?? product.sku,
        image: cover?.url ?? null,
        price: selectedVariant?.price ?? product.price,
        salePrice: selectedVariant?.price != null ? null : product.sale_price,
      },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-md border border-border">
        <button
          type="button"
          aria-label="減少數量"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="flex h-10 w-9 items-center justify-center text-foreground hover:bg-surface-muted"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-8 text-center text-sm">{quantity}</span>
        <button
          type="button"
          aria-label="增加數量"
          onClick={() => setQuantity((q) => q + 1)}
          className="flex h-10 w-9 items-center justify-center text-foreground hover:bg-surface-muted"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <Button
        type="button"
        size="lg"
        variant={disabled ? "secondary" : "primary"}
        disabled={disabled}
        onClick={handleAdd}
        className="flex-1"
      >
        <MessageSquareText className="h-4 w-4" />
        {disabled ? "已售完" : added ? "已加入詢價清單" : "加入詢價清單"}
      </Button>
    </div>
  );
}
