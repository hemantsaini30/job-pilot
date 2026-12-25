import { after, NextResponse, type NextRequest } from "next/server";

import { flushPostHogLogs, getPostHogLogger, SeverityNumber } from "@/lib/posthog-logger";
import { createPostHogServer } from "@/lib/posthog-server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const code = request.nextUrl.searchParams.get("code");
  const logger = getPostHogLogger();
  // Flush after the response is sent so delivery never delays the redirect.
  after(flushPostHogLogs);

  if (code) {
    try {
      const supabase = await createSupabaseServer();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        const user = data?.user;
        logger?.emit({
          body: "OAuth code exchange succeeded",
          severityNumber: SeverityNumber.INFO,
          attributes: {
            provider: user?.app_metadata?.provider,
            posthogDistinctId: user?.id,
          },
        });
        const posthog = user ? createPostHogServer() : null;
        if (posthog && user) {
          posthog.capture({
            distinctId: user.id,
            event: "sign_in_completed",
            properties: { userId: user.id, provider: user.app_metadata?.provider },
          });
          // Delivery finishes after the response, so a slow PostHog never holds up sign-in
          after(() => posthog.shutdown(3000).catch(() => {}));
        }
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      logger?.emit({
        body: "OAuth code exchange failed",
        severityNumber: SeverityNumber.WARN,
        attributes: { error_name: error.name, error_status: error.status },
      });
      console.error("[auth/callback]", error);
    } catch (error) {
      logger?.emit({
        body: "OAuth callback threw unexpectedly",
        severityNumber: SeverityNumber.ERROR,
        attributes: { error_name: error instanceof Error ? error.name : "unknown" },
      });
      console.error("[auth/callback]", error);
    }
  } else {
    logger?.emit({
      body: "OAuth callback received without a code",
      severityNumber: SeverityNumber.WARN,
    });
    console.error(
      "[auth/callback]",
      request.nextUrl.searchParams.get("error_description") ?? "Missing code",
    );
  }

  return NextResponse.redirect(
    new URL("/login?error=sign_in_failed", request.url),
  );
}
