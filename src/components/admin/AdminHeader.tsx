import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/admin/(dashboard)/actions";

export function AdminHeader({
  fullName,
  siteName,
}: {
  fullName: string | null;
  siteName: string;
}) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4">
      <Link href="/admin" className="font-semibold text-foreground">
        {siteName} 管理後台
      </Link>
      <div className="flex items-center gap-3">
        {fullName && <span className="text-sm text-muted-foreground">{fullName}</span>}
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            登出
          </button>
        </form>
      </div>
    </header>
  );
}
