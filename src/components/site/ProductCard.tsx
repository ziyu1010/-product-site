import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { StockBadge } from "@/components/ui/StockBadge";
import { FavoriteButton } from "@/components/site/FavoriteButton";

import type { ProductWithRelations } from "@/lib/types/product";

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const cover =
    product.product_images.find((img) => img.is_cover) ?? product.product_images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition hover:shadow-md"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt_text || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-8 w-8" />
          </div>
        )}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.is_new && <Badge variant="new">新品</Badge>}
          {product.is_hot && <Badge variant="hot">熱賣</Badge>}
          {product.sale_price != null && <Badge variant="sale">優惠</Badge>}
        </div>
        <FavoriteButton productId={product.id} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {product.category && (
          <span className="text-xs text-muted-foreground">{product.category.name}</span>
        )}
        <h3 className="line-clamp-2 text-sm font-medium text-foreground">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <PriceTag price={product.price} salePrice={product.sale_price} size="sm" />
          <StockBadge product={product} />
        </div>
      </div>
    </Link>
  );
}
