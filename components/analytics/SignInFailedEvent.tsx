"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

// Captured in the browser, not in /callback, so it shares the visitor's id with sign_in_started
export function SignInFailedEvent(): null {
  useEffect(() => {
    // A reload or a Back visit shows the same failure again, not a new one
    const [entry] = performance.getEntriesByType("navigation");
    if (entry instanceof PerformanceNavigationTiming && entry.type !== "navigate") return;

    posthog.capture("sign_in_failed", { stage: "callback" });
  }, []);

  return null;
}
