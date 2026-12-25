"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

type Props = {
  userId: string;
  email?: string;
  name?: string;
};

// Sign-in finishes on the server, so the page it lands on is where the browser first learns
// who the user is
export function PostHogIdentify({ userId, email, name }: Props): null {
  useEffect(() => {
    if (!userId || !posthog.__loaded) return;
    if (posthog.get_distinct_id() === userId) return;

    posthog.identify(userId, {
      ...(email ? { email } : {}),
      ...(name ? { name } : {}),
    });
  }, [userId, email, name]);

  return null;
}
