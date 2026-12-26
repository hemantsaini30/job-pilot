import Link from "next/link";

import type { ActivityItem } from "@/types";

const DOT_CLASS = {
  info: { ring: "bg-info-light", dot: "bg-info" },
  success: { ring: "bg-success-light", dot: "bg-success-alt" },
};

type Props = {
  /** null when the activity could not be read */
  items: ActivityItem[] | null;
};

export function RecentActivity({ items }: Props) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface shadow-sm">
      <h2 className="border-b border-border px-6 py-5 text-base font-semibold text-text-primary">
        Recent Activity
      </h2>
      {items === null ? (
        <p role="alert" className="px-6 py-10 text-center text-sm text-text-muted">
          Could not load your activity. Please refresh the page.
        </p>
      ) : items.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm">
          <p className="text-text-muted">
            No activity yet. Your searches and company research will show here.
          </p>
          <Link
            href="/find-jobs"
            className="mt-3 inline-block font-semibold text-accent hover:opacity-80"
          >
            Find jobs
          </Link>
        </div>
      ) : (
        <ul className="space-y-6 px-[23px] pt-6 pb-[23px]">
          {items.map(({ id, tone, title, time }, index) => (
            <li key={id} className="relative pl-[27px]">
              {index < items.length - 1 && (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-px w-0.5 bg-border"
                />
              )}
              <span
                aria-hidden
                className={`absolute top-1 -left-1.5 flex size-4 items-center justify-center rounded-full border border-surface ${DOT_CLASS[tone].ring}`}
              >
                <span className={`size-2 rounded-full ${DOT_CLASS[tone].dot}`} />
              </span>
              <p className="text-sm font-medium wrap-break-word text-text-primary">
                {title}
              </p>
              <p className="mt-1 text-xs text-text-muted">{time}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
