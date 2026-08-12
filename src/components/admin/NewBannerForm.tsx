"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BannerImageCropModal } from "@/components/admin/BannerImageCropModal";
import { createBannerAction } from "@/app/admin/(dashboard)/banners/actions";
import { compressImage } from "@/lib/utils/image";

export function NewBannerForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [croppingFile, setCroppingFile] = useState<File | null>(null);
  const [croppedImage, setCroppedImage] = useState<File | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (file) setCroppingFile(file);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!croppedImage) {
      setError("請選擇並調整 Banner 圖片");
      return;
    }
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      formData.set("image", await compressImage(croppedImage));
      const result = await createBannerAction({}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      formRef.current?.reset();
      setCroppedImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    });
  }

  return (
    <>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="mb-6 flex flex-col gap-3 rounded-lg border border-border p-4"
      >
        <h2 className="text-sm font-medium text-foreground">新增 Banner</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">圖片 *</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileChange(e.target.files)}
              className="block w-full text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-surface-muted file:px-3 file:py-1.5 file:text-sm"
            />
            {croppedImage && <p className="mt-1 text-xs text-success">已選擇並調整範圍</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">連結網址</label>
            <Input name="link_url" placeholder="/products/xxx 或 https://..." />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">標題</label>
            <Input name="title" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">副標題</label>
            <Input name="subtitle" />
          </div>
        </div>
        {error && <p className="text-sm text-accent">{error}</p>}
        <div>
          <Button type="submit" disabled={isPending}>
            {isPending ? "新增中..." : "新增 Banner"}
          </Button>
        </div>
      </form>

      {croppingFile && (
        <BannerImageCropModal
          file={croppingFile}
          onCancel={() => {
            setCroppingFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          onConfirm={(file) => {
            setCroppedImage(file);
            setCroppingFile(null);
          }}
        />
      )}
    </>
  );
}
