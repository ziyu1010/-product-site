"use client";

import { MessageSquareText, Trash2 } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { InquiryItemRow } from "@/components/site/InquiryItemRow";
import { InquirySummaryPanel } from "@/components/site/InquirySummaryPanel";
import { useInquiryItems } from "@/lib/hooks/useInquiry";
import { clearInquiry } from "@/lib/stores/inquiry";

export function InquiryPageClient({ lineId }: { lineId: string | null }) {
  const items = useInquiryItems();

  return (
    <Container className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">詢價清單</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearInquiry()}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent"
          >
            <Trash2 className="h-4 w-4" />
            清空清單
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="詢價清單目前是空的" />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0">
            {items.map((item) => (
              <InquiryItemRow key={`${item.productId}:${item.variantId ?? ""}`} item={item} />
            ))}
          </div>

          <div className="min-w-0">
            <InquirySummaryPanel lineId={lineId} />
          </div>
        </div>
      )}
    </Container>
  );
}
