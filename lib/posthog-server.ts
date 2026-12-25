import { PostHog } from "posthog-node";

import { getPostHogConfig, getPostHogConfigMessage } from "@/lib/posthog-config";

// Per-request client: route handlers are torn down after responding, so every event is sent
// immediately and the caller shuts it down. Returns null when PostHog is not configured.
export function createPostHogServer(): PostHog | null {
  const config = getPostHogConfig();
  if (!config) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(getPostHogConfigMessage());
    }
    return null;
  }

  return new PostHog(config.token, {
    host: config.host,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
    enableExceptionAutocapture: true,
  });
}
