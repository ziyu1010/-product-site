"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowUp, ArrowDown, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { BannerImageCropModal } from "@/components/admin/BannerImageCropModal";
import {
  updateBannerAction,
  toggleBannerActiveAction,
  deleteBannerAction,
} from "@/app/admin/(dashboard)/banners/actions";
import { compressImage } from "@/lib/utils/image";
import type { Banner } from "@/lib/types/product";

export function BannerRow({
  banner,
  isFirst,
  isLast,
  onMove,
}: {
  banner: Banner;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [croppingFile, setCroppingFile] = useState<File | null>(null);
  const [croppedImage, setCroppedImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (file) setCroppingFile(file);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.delete("image");

    startTransition(async () => {
      if (croppedImage) {
        formData.set("image", await compressImage(croppedImage));
      }
      const result = await updateBannerAction(banner.id, {}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      setEditing(false);
      setCroppedImage(null);
      router.refresh();
    });
  }

  function handleToggleActive() {
    startTransition(async () => {
      await toggleBannerActiveAction(banner.id, !banner.is_active);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm("確定要刪除此 Banner 嗎？")) return;
    startTransition(async () => {
      await deleteBannerAction(banner.id);
      router.refresh();
    });
  }

  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-0">
      <div className="flex flex-col pt-1">
        <button
          type="button"
          aria-label="上移"
          disabled={isFirst || isPending}
          onClick={() => onMove(-1)}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="下移"
          disabled={isLast || isPending}
          onClick={() => onMove(1)}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md bg-surface-muted">
        <Image src={banner.image_url} alt={banner.title ?? ""} fill sizes="112px" className="object-cover" />
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-1 flex-col gap-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input name="title" defaultValue={banner.title ?? ""} placeholder="標題" />
            <Input name="subtitle" defaultValue={banner.subtitle ?? ""} placeholder="副標題" />
            <Input name="link_url" defaultValue={banner.link_url ?? ""} placeholder="連結網址" />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileChange(e.target.files)}
                className="block text-xs text-foreground file:mr-2 file:rounded-md file:border-0 file:bg-surface-muted file:px-2 file:py-1 file:text-xs"
              />
              {croppedImage && <p className="mt-1 text-xs text-success">已選擇並調整範圍</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "儲存中..." : "儲存"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setCroppedImage(null);
              }}
              className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {error && <p className="text-sm text-accent">{error}</p>}
        </form>
      ) : (
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">{banner.title || "（無標題）"}</span>
            <Badge variant={banner.is_active ? "in_stock" : "default"}>
              {banner.is_active ? "顯示中" : "已隱藏"}
            </Badge>
          </div>
          {banner.subtitle && <p className="text-xs text-muted-foreground">{banner.subtitle}</p>}
          {banner.link_url && (
            <p className="text-xs text-muted-foreground">連結：{banner.link_url}</p>
          )}
        </div>
      )}

      {!editing && (
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="編輯 Banner"
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleToggleActive}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {banner.is_active ? "隱藏" : "顯示"}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            aria-label="刪除 Banner"
            className="text-muted-foreground hover:text-accent"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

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
    </div>
  );
}
