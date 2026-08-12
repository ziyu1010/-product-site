"use client";

import { useState } from "react";
import { MessageSquareText, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useInquiryItems } from "@/lib/hooks/useInquiry";
import { buildInquiryText } from "@/lib/stores/inquiry";

export function InquirySummaryPanel({ lineId }: { lineId: string | null }) {
  const items = useInquiryItems();
  const [copied, setCopied] = useState(false);
  const text = buildInquiryText(items);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const lineUrl = lineId
    ? `https://line.me/R/ti/p/${encodeURIComponent(lineId)}`
    : `https://line.me/R/msg/text/?${encodeURIComponent(text)}`;

  return (
    <div>
      <h2 className="mb-2 text-sm font-medium text-foreground">詢問內容預覽</h2>
      <textarea
        readOnly
        value={text}
        rows={10}
        className="w-full rounded-md border border-border bg-surface-muted p-3 text-sm text-foreground"
      />
      {lineId && (
        <p className="mt-2 text-xs text-muted-foreground">
          請先按「複製文字」，再按「透過 LINE 詢問」跳到我們的官方 LINE，貼上訊息即可。
        </p>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button type="button" variant="outline" onClick={handleCopy} className="flex-1">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "已複製" : "複製文字"}
        </Button>
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          <MessageSquareText className="h-4 w-4" />
          透過 LINE 詢問
        </a>
      </div>
    </div>
  );
}
