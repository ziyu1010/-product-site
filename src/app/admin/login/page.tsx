import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getSiteSettings } from "@/lib/data/settings";
import { siteConfig } from "@/lib/utils/site";

export default async function AdminLoginPage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || siteConfig.name;

  return <AdminLoginForm siteName={siteName} />;
}
