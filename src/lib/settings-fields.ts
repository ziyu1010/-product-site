export const SETTINGS_FIELDS = [
  { key: "site_name", label: "網站名稱" },
  { key: "site_description", label: "網站簡介" },
  { key: "contact_phone", label: "聯絡電話" },
  { key: "contact_email", label: "聯絡信箱" },
  { key: "contact_line_id", label: "LINE ID" },
  { key: "contact_address", label: "地址" },
  { key: "footer_note", label: "頁尾備註" },
] as const;

export type TextSettingKey = (typeof SETTINGS_FIELDS)[number]["key"];
export type SettingKey = TextSettingKey | "logo_url";
export type SiteSettingsMap = Partial<Record<SettingKey, string>>;
