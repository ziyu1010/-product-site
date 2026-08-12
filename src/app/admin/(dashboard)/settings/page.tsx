import { SettingsForm } from "@/components/admin/SettingsForm";
import { LogoUploader } from "@/components/admin/LogoUploader";
import { getSiteSettings } from "@/lib/data/settings";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-foreground">網站設定</h1>
      <div className="mb-8 max-w-lg">
        <LogoUploader logoUrl={settings.logo_url ?? null} />
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
