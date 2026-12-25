// Shared by the browser and server clients. A missing or malformed value turns PostHog off
// instead of throwing, so analytics can never break the app.
type PostHogConfig = {
  token: string;
  host: string;
};

function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function getPostHogConfig(): PostHogConfig | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "");

  return token && host && isHttpUrl(host) ? { token, host } : null;
}

export function getPostHogConfigMessage(): string {
  const name = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()
    ? "NEXT_PUBLIC_POSTHOG_HOST"
    : "NEXT_PUBLIC_POSTHOG_KEY";

  return `${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`;
}
