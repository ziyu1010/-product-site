"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateSiteSettingsAction, type SettingsFormState } from "@/app/admin/(dashboard)/settings/actions";
import { SETTINGS_FIELDS, type SiteSettingsMap } from "@/lib/settings-fields";

const initialState: SettingsFormState = {};

export function SettingsForm({ settings }: { settings: SiteSettingsMap }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateSiteSettingsAction, initialState);

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-4">
      {SETTINGS_FIELDS.map((field) => (
        <div key={field.key}>
          <label className="mb-1 block text-sm font-medium text-foreground">{field.label}</label>
          <Input name={field.key} defaultValue={settings[field.key] ?? ""} />
        </div>
      ))}
      {state.error && <p className="text-sm text-accent">{state.error}</p>}
      {state.success && <p className="text-sm text-success">已儲存</p>}
      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "儲存中..." : "儲存設定"}
        </Button>
      </div>
    </form>
  );
}
