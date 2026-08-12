export function formatPrice(amount: number): string {
  return `NT$${Math.round(amount).toLocaleString("zh-TW")}`;
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^\w一-龥-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function discountPercent(price: number, salePrice: number): number {
  if (price <= 0) return 0;
  return Math.round(100 - (salePrice / price) * 100);
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
