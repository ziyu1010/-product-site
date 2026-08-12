"use client";

import { useState } from "react";
import { ProductSpecs } from "@/components/site/ProductSpecs";
import { ProductGrid } from "@/components/site/ProductGrid";
import { cn } from "@/lib/utils/cn";
import type { ProductSpec } from "@/lib/types/database";
import type { ProductWithRelations } from "@/lib/types/product";

export function ProductDetailTabs({
  description,
  specs,
  notes,
  relatedProducts,
}: {
  description: string | null;
  specs: ProductSpec[];
  notes: string | null;
  relatedProducts: ProductWithRelations[];
}) {
  const hasDetail = Boolean(description) || specs.length > 0 || Boolean(notes);
  const hasRelated = relatedProducts.length > 0;
  const [tab, setTab] = useState<"detail" | "related">(hasDetail ? "detail" : "related");

  if (!hasDetail && !hasRelated) return null;

  return (
    <div className="border-t border-border py-10">
      <div className="flex gap-6 border-b border-border">
        {hasDetail && (
          <button
            type="button"
            onClick={() => setTab("detail")}
            className={cn(
              "border-b-2 py-3 text-sm font-medium",
              tab === "detail"
                ? "border-accent text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            詳細說明
          </button>
        )}
        {hasRelated && (
          <button
            type="button"
            onClick={() => setTab("related")}
            className={cn(
              "border-b-2 py-3 text-sm font-medium",
              tab === "related"
                ? "border-accent text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            相關商品
          </button>
        )}
      </div>

      <div className="pt-8">
        {tab === "detail" && hasDetail && (
          <div className="flex flex-col gap-8">
            {description && (
              // Authored by admins via the rich-text editor, not public user input.
              <div
                className="prose prose-sm max-w-none prose-img:rounded-md sm:prose-base"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
            {specs.length > 0 && (
              <div>
                <h2 className="mb-2 text-base font-semibold text-foreground">商品規格</h2>
                <ProductSpecs specs={specs} />
              </div>
            )}
            {notes && (
              <div>
                <h2 className="mb-2 text-base font-semibold text-foreground">注意事項</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {notes}
                </p>
              </div>
            )}
          </div>
        )}
        {tab === "related" && hasRelated && <ProductGrid products={relatedProducts} />}
      </div>
    </div>
  );
}
