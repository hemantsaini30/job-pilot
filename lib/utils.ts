export const MAX_WORK_ROLES = 3;

/** A score of this or more is a strong match */
export const MATCH_THRESHOLD = 70;

const RELATIVE_TIME = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

/** "Just now", "5 minutes ago", "Yesterday", "3 days ago" */
export function formatTimeAgo(timestamp: string): string {
  const minutes = Math.floor((Date.now() - Date.parse(timestamp)) / 60_000);
  if (minutes < 1) return "Just now";

  const text =
    minutes < 60
      ? RELATIVE_TIME.format(-minutes, "minute")
      : minutes < 1440
        ? RELATIVE_TIME.format(-Math.floor(minutes / 60), "hour")
        : RELATIVE_TIME.format(-Math.floor(minutes / 1440), "day");

  return text[0].toUpperCase() + text.slice(1);
}
