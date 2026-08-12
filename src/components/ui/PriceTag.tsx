import { formatPrice, discountPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface PriceTagProps {
  price: number;
  salePrice?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: { sale: "text-sm", original: "text-xs" },
  md: { sale: "text-base", original: "text-sm" },
  lg: { sale: "text-xl", original: "text-sm" },
};

export function PriceTag({ price, salePrice, size = "md", className }: PriceTagProps) {
  const hasDiscount = salePrice != null && salePrice < price;
  const s = sizeClasses[size];

  if (!hasDiscount) {
    return (
      <span className={cn("font-semibold text-foreground", s.sale, className)}>
        {formatPrice(price)}
      </span>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-baseline gap-1.5", className)}>
      <span className={cn("font-semibold text-accent", s.sale)}>
        {formatPrice(salePrice)}
      </span>
      <span className={cn("text-muted-foreground line-through", s.original)}>
        {formatPrice(price)}
      </span>
      <span className="text-xs font-medium text-accent">
        -{discountPercent(price, salePrice)}%
      </span>
    </div>
  );
}
