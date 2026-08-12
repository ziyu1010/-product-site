import { readLocalStore, writeLocalStore, subscribeLocalStore } from "@/lib/stores/local-store";

const KEY = "inquiry-list";

export interface InquiryItem {
  productId: string;
  variantId: string | null;
  variantName: string | null;
  name: string;
  slug: string;
  sku: string | null;
  image: string | null;
  price: number;
  salePrice: number | null;
  quantity: number;
  note: string;
}

function isSameLine(item: InquiryItem, productId: string, variantId: string | null) {
  return item.productId === productId && item.variantId === variantId;
}

export function getInquiryItems(): InquiryItem[] {
  return readLocalStore<InquiryItem[]>(KEY, []);
}

export function addToInquiry(
  item: Omit<InquiryItem, "quantity" | "note" | "variantId" | "variantName"> & {
    variantId?: string | null;
    variantName?: string | null;
  },
  quantity = 1,
) {
  const variantId = item.variantId ?? null;
  const variantName = item.variantName ?? null;
  const current = getInquiryItems();
  const existing = current.find((i) => isSameLine(i, item.productId, variantId));
  const next = existing
    ? current.map((i) =>
        isSameLine(i, item.productId, variantId) ? { ...i, quantity: i.quantity + quantity } : i,
      )
    : [...current, { ...item, variantId, variantName, quantity, note: "" }];
  writeLocalStore(KEY, next);
}

export function updateInquiryQuantity(
  productId: string,
  variantId: string | null,
  quantity: number,
) {
  const next = getInquiryItems().map((i) =>
    isSameLine(i, productId, variantId) ? { ...i, quantity: Math.max(1, quantity) } : i,
  );
  writeLocalStore(KEY, next);
}

export function updateInquiryNote(productId: string, variantId: string | null, note: string) {
  const next = getInquiryItems().map((i) =>
    isSameLine(i, productId, variantId) ? { ...i, note } : i,
  );
  writeLocalStore(KEY, next);
}

export function removeFromInquiry(productId: string, variantId: string | null) {
  writeLocalStore(
    KEY,
    getInquiryItems().filter((i) => !isSameLine(i, productId, variantId)),
  );
}

export function clearInquiry() {
  writeLocalStore(KEY, []);
}

export function subscribeInquiry(callback: () => void) {
  return subscribeLocalStore(KEY, callback);
}

export function buildInquiryText(items: InquiryItem[]): string {
  if (items.length === 0) return "";
  const lines = items.map((item, index) => {
    const priceText =
      item.salePrice != null ? `NT$${item.salePrice}` : `NT$${item.price}`;
    const variantText = item.variantName ? `｜${item.variantName}` : "";
    const skuText = item.sku ? `（${item.sku}）` : "";
    const noteText = item.note ? `\n  備註：${item.note}` : "";
    return `${index + 1}. ${item.name}${variantText}${skuText} x ${item.quantity} - ${priceText}${noteText}`;
  });
  return ["您好，我想詢問以下商品：", "", ...lines].join("\n");
}
