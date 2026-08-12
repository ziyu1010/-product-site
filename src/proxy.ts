import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only /admin needs the auth gate — public storefront pages don't touch
  // Supabase auth, so skip the proxy there entirely.
  matcher: ["/admin/:path*"],
};
