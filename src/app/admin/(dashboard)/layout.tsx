import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/data/admin/guard";
import { getSiteSettings } from "@/lib/data/settings";
import { siteConfig } from "@/lib/utils/site";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, settings] = await Promise.all([requireAdmin(), getSiteSettings()]);
  const siteName = settings.site_name || siteConfig.name;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <AdminHeader fullName={profile.full_name} siteName={siteName} />
        <main className="flex-1 bg-background p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
