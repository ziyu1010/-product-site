"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { uploadLogoAction, removeLogoAction } from "@/app/admin/(dashboard)/settings/logo-actions";
import { compressImage } from "@/lib/utils/image";

export function LogoUploader({ logoUrl }: { logoUrl: string | null }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSelect(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    startTransition(async () => {
      const compressed = file.type === "image/svg+xml" ? file : await compressImage(file);
      const formData = new FormData();
      formData.append("file", compressed);
      const result = await uploadLogoAction(formData);
      if (result.error) setError(result.error);
      else setError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    });
  }

  function handleRemove() {
    startTransition(async () => {
      await removeLogoAction();
      router.refresh();
    });
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-foreground">網站 Logo</label>
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-muted">
          {logoUrl ? (
            <Image src={logoUrl} alt="網站 Logo" width={64} height={64} className="h-full w-full object-contain" />
          ) : (
            <span className="text-xs text-muted-foreground">無</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handleSelect(e.target.files)}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              {isPending ? "處理中..." : logoUrl ? "更換 Logo" : "上傳 Logo"}
            </Button>
            {logoUrl && (
              <Button type="button" variant="ghost" size="sm" disabled={isPending} onClick={handleRemove}>
                <X className="h-4 w-4" />
                移除
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">建議正方形圖片，最大 2MB</p>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-accent">{error}</p>}
    </div>
  );
}
