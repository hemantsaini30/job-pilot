import { NextResponse, type NextRequest } from "next/server";

import { createSupabaseServer } from "@/lib/supabase-server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    try {
      const supabase = await createSupabaseServer();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      console.error("[auth/callback]", error);
    } catch (error) {
      console.error("[auth/callback]", error);
    }
  } else {
    console.error(
      "[auth/callback]",
      request.nextUrl.searchParams.get("error_description") ?? "Missing code",
    );
  }

  return NextResponse.redirect(
    new URL("/login?error=sign_in_failed", request.url),
  );
}
