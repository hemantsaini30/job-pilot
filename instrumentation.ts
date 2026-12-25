import type { Instrumentation } from "next";

// Reports errors thrown in Server Components, Route Handlers and Server Actions to PostHog.
export const onRequestError: Instrumentation.onRequestError = async (err, request) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { createPostHogServer } = await import("@/lib/posthog-server");
  const client = createPostHogServer();
  if (!client) return;

  try {
    // Link the error to the browser's PostHog distinct id when the cookie is present.
    let distinctId: string | undefined;
    const cookieHeader = request.headers.cookie;
    const cookie = Array.isArray(cookieHeader) ? cookieHeader.join("; ") : cookieHeader;
    const match = cookie?.match(/ph_phc_[^=]+_posthog=([^;]+)/);
    if (match) {
      try {
        distinctId = JSON.parse(decodeURIComponent(match[1])).distinct_id;
      } catch {
        // ignore malformed cookie
      }
    }

    await client.captureExceptionImmediate(err, {
      distinctId,
      properties: {
        request_path: request.path,
        request_method: request.method,
      },
    });
  } catch (error) {
    console.error("[instrumentation]", error);
  } finally {
    await client.shutdown(3000).catch(() => {});
  }
};
