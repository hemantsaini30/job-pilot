import {
  Briefcase,
  Building2,
  Calendar,
  DollarSign,
  ExternalLink,
  MapPin,
} from "lucide-react";

import { MATCH_THRESHOLD } from "@/lib/utils";
import type { JobDetails } from "@/types";

const JOB_TYPES = {
  fulltime: "Full-time",
  parttime: "Part-time",
  contract: "Contract",
};

function scoreClass(score: number): string {
  if (score >= MATCH_THRESHOLD) {
    return "bg-success-lightest text-success-foreground";
  }
  return score >= 50
    ? "bg-surface-secondary text-warning"
    : "bg-surface-secondary text-text-secondary";
}

type Props = {
  job: JobDetails;
};

export function JobInfo({ job }: Props) {
  const facts = [
    {
      label: "Salary Est.",
      // The design joins a range with a dash, not the hyphen it is stored with
      value: job.salary?.replace(" - ", " – "),
      Icon: DollarSign,
      tone: "bg-success-lightest text-success",
    },
    {
      label: "Location",
      value: job.location,
      Icon: MapPin,
      tone: "bg-info-lightest text-info-medium",
      isOneLine: true,
    },
    {
      label: "Job Type",
      value: job.jobType && JOB_TYPES[job.jobType],
      Icon: Briefcase,
      tone: "bg-accent-muted text-accent",
    },
    {
      label: "Date Found",
      value: job.foundAt,
      Icon: Calendar,
      tone: "bg-surface-secondary text-text-secondary",
    },
  ];

  return (
    <>
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary">
            <Building2 aria-hidden className="size-6 text-text-muted" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold wrap-break-word text-text-primary">
              {job.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-[9px] gap-y-1">
              <p className="min-w-0 text-sm font-medium wrap-break-word text-text-secondary">
                {job.company}
              </p>
              {job.matchScore !== null && (
                <>
                  <span
                    aria-hidden
                    className="size-1 rounded-full bg-text-muted"
                  />
                  <p
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${scoreClass(job.matchScore)}`}
                  >
                    {job.matchScore}% Match Score
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
        {job.postUrl && (
          <a
            href={job.postUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[38px] shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-[15px] text-sm font-medium text-text-primary hover:bg-surface-secondary"
          >
            <ExternalLink aria-hidden className="size-3.5" />
            View Job Post
          </a>
        )}
      </section>

      <dl className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ label, value, Icon, tone, isOneLine }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-3 sm:gap-3 sm:p-4"
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}
            >
              <Icon aria-hidden className="size-5" />
            </span>
            {/* The label is read first and shown underneath */}
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="mt-0.5 text-xs font-medium tracking-wide text-text-muted uppercase">
                {label}
              </dt>
              <dd
                title={isOneLine ? (value ?? undefined) : undefined}
                className={`text-sm font-semibold text-text-primary ${isOneLine ? "truncate" : "wrap-break-word"}`}
              >
                {value ?? "—"}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </>
  );
}
