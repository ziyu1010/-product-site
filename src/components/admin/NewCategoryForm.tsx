"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createCategoryAction } from "@/app/admin/(dashboard)/categories/actions";
import { slugify } from "@/lib/utils/format";

export function NewCategoryForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createCategoryAction({}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      formRef.current?.reset();
      setName("");
      setSlug("");
      setSlugTouched(false);
      router.refresh();
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="mb-6 flex flex-wrap items-end gap-2">
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground">分類名稱 *</label>
        <Input
          name="name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          className="w-40"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground">Slug *</label>
        <Input
          name="slug"
          required
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          className="w-40"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground">說明</label>
        <Input name="description" className="w-56" />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "新增中..." : "新增分類"}
      </Button>
      {error && <p className="w-full text-sm text-accent">{error}</p>}
    </form>
  );
}
