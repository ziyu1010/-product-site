"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";
import { PriceTag } from "@/components/ui/PriceTag";
import { Textarea } from "@/components/ui/Input";
import {
  updateInquiryQuantity,
  updateInquiryNote,
  removeFromInquiry,
  type InquiryItem,
} from "@/lib/stores/inquiry";

export function InquiryItemRow({ item }: { item: InquiryItem }) {
  return (
    <div className="flex gap-3 border-b border-border py-4 last:border-0">
      <Link
        href={`/products/${item.slug}`}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-surface-muted"
      >
        {item.image ? (
          <Image src={item.image} alt={item.name} fill sizes="80px" className="object-contain" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-6 w-6" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${item.slug}`} className="text-sm font-medium text-foreground">
            {item.name}
          </Link>
          <button
            type="button"
            aria-label="移除商品"
            onClick={() => removeFromInquiry(item.productId, item.variantId)}
            className="text-muted-foreground hover:text-accent"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        {item.variantName && <p className="text-xs text-muted-foreground">選項：{item.variantName}</p>}
        {item.sku && <p className="text-xs text-muted-foreground">編號：{item.sku}</p>}
        <PriceTag price={item.price} salePrice={item.salePrice} size="sm" />

        <div className="mt-1 flex items-center gap-2">
          <div className="flex items-center rounded-md border border-border">
            <button
              type="button"
              aria-label="減少數量"
              onClick={() => updateInquiryQuantity(item.productId, item.variantId, item.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center hover:bg-surface-muted"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm">{item.quantity}</span>
            <button
              type="button"
              aria-label="增加數量"
              onClick={() => updateInquiryQuantity(item.productId, item.variantId, item.quantity + 1)}
              className="flex h-8 w-8 items-center justify-center hover:bg-surface-muted"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <Textarea
          defaultValue={item.note}
          placeholder="備註（選填，例如指定顏色、規格）"
          rows={2}
          className="mt-1 text-sm"
          onBlur={(e) => updateInquiryNote(item.productId, item.variantId, e.target.value)}
        />
      </div>
    </div>
  );
}
