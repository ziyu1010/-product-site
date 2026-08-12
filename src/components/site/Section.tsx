import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils/cn";

export function Section({
  title,
  href,
  tone = "default",
  children,
}: {
  title: string;
  href?: string;
  tone?: "default" | "muted";
  children: React.ReactNode;
}) {
  return (
    <section className={cn("py-12", tone === "muted" && "bg-surface-muted")}>
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-xl font-medium tracking-wide text-foreground sm:text-2xl">
            {title}
          </h2>
          {href && (
            <Link
              href={href}
              className="flex shrink-0 items-center text-sm text-muted-foreground hover:text-foreground"
            >
              查看全部
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}
