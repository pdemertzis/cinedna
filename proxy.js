import { NextResponse } from "next/server";
import { ACCOUNTS_ENABLED } from "@/lib/features";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request) {
  if (!ACCOUNTS_ENABLED) return NextResponse.next();
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|auth/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
