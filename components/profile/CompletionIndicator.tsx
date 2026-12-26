import { CircleAlert } from "lucide-react";
import Link from "next/link";

const RING_RADIUS = 58.5;
const RING_WIDTH = 13;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
// How far a round line cap reaches past the end of its arc, in degrees
const CAP_ANGLE = (RING_WIDTH / 2 / RING_RADIUS) * (180 / Math.PI);

type Props = {
  percentage: number;
  missingFields: string[];
  /** Where to fill the fields in, for a banner that is not already above the form */
  profileHref?: string;
};

export function CompletionIndicator({
  percentage,
  missingFields,
  profileHref,
}: Props) {
  // Shortened by one cap at each end, so the painted arc covers exactly the percentage
  const arcLength = Math.max(
    (percentage / 100) * CIRCUMFERENCE - RING_WIDTH,
    0,
  );

  return (
    <section className="flex flex-col-reverse items-center justify-between gap-6 rounded-2xl border border-error-light bg-error-wash p-5 shadow-sm sm:flex-row sm:p-8">
      <div className="w-full">
        <h1 className="flex items-center gap-2 text-xl font-bold text-text-primary">
          <CircleAlert aria-hidden className="size-5 shrink-0 text-error-medium" />
          Profile needs attention
        </h1>
        <p className="mt-2 max-w-[440px] text-sm leading-relaxed text-text-dark">
          Complete the missing fields to improve your chance of getting tailored
          matches and generating quality resumes.
        </p>
        <ul aria-label="Missing fields" className="mt-4 flex flex-wrap gap-2">
          {missingFields.map((field) => (
            <li
              key={field}
              className="rounded-sm bg-error-lightest px-2 py-1 text-xs font-bold tracking-wider text-error-medium uppercase"
            >
              {field}
            </li>
          ))}
        </ul>
        {profileHref && (
          <Link
            href={profileHref}
            className="mt-4 inline-block text-sm font-semibold text-accent hover:opacity-80"
          >
            Complete your profile
          </Link>
        )}
      </div>
      <div className="relative size-36 shrink-0">
        <svg
          viewBox="0 0 144 144"
          fill="none"
          strokeWidth={RING_WIDTH}
          aria-hidden
          className="size-36"
        >
          <circle cx="72" cy="72" r={RING_RADIUS} className="stroke-error-light" />
          {percentage > 0 && (
            <circle
              cx="72"
              cy="72"
              r={RING_RADIUS}
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${CIRCUMFERENCE}`}
              transform={`rotate(${CAP_ANGLE - 90} 72 72)`}
              className="stroke-error"
            />
          )}
        </svg>
        <p className="absolute inset-0 flex items-center justify-center text-[30px] font-bold text-text-primary">
          {percentage}%<span className="sr-only"> complete</span>
        </p>
      </div>
    </section>
  );
}
