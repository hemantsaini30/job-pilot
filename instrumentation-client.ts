import posthog from "posthog-js";

import { getPostHogConfig, getPostHogConfigMessage } from "@/lib/posthog-config";

const config = getPostHogConfig();

if (config) {
  posthog.init(config.token, {
    api_host: config.host,
    // Include the defaults option as required by PostHog
    defaults: "2026-08-30",
    // Enables capturing unhandled exceptions via Error Tracking
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
} else if (process.env.NODE_ENV === "development") {
  console.error(getPostHogConfigMessage());
}
