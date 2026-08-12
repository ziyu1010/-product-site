import "server-only";
import { createClient } from "@/lib/supabase/server";
import { type SettingKey, type SiteSettingsMap } from "@/lib/settings-fields";

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("key, value");

  if (error) {
    console.error("getSiteSettings error", error);
    return {};
  }

  const map: SiteSettingsMap = {};
  for (const row of data ?? []) {
    if (typeof row.value === "string") {
      map[row.key as SettingKey] = row.value;
    }
  }
  return map;
}
