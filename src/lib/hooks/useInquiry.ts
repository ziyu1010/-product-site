"use client";

import { useSyncExternalStore } from "react";
import { getInquiryItems, subscribeInquiry } from "@/lib/stores/inquiry";
import type { InquiryItem } from "@/lib/stores/inquiry";

const EMPTY_INQUIRY: InquiryItem[] = [];

function getServerSnapshot() {
  return EMPTY_INQUIRY;
}

export function useInquiryItems() {
  return useSyncExternalStore(subscribeInquiry, getInquiryItems, getServerSnapshot);
}
