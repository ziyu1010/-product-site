import type { ProductSpec } from "@/lib/types/database";

export function ProductSpecs({ specs }: { specs: ProductSpec[] }) {
  if (!specs || specs.length === 0) return null;

  return (
    <dl className="divide-y divide-border rounded-lg border border-border">
      {specs.map((spec, index) => (
        <div key={index} className="flex px-4 py-2.5 text-sm">
          <dt className="w-24 shrink-0 text-muted-foreground">{spec.label}</dt>
          <dd className="text-foreground">{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}
