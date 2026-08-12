import { InquiryPageClient } from "@/components/site/InquiryPageClient";
import { getSiteSettings } from "@/lib/data/settings";

export default async function InquiryPage() {
  const settings = await getSiteSettings();
  return <InquiryPageClient lineId={settings.contact_line_id || null} />;
}
