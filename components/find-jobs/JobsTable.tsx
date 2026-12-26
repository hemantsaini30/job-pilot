import { Building2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { AdzunaCredit } from "@/components/find-jobs/AdzunaCredit";
import { MatchScoreBar } from "@/components/find-jobs/MatchScoreBar";
import { jobDetailsUrl } from "@/lib/job-list";
import type { JobListItem, JobListView } from "@/types";

// Each header has its own left padding because the design does not line it up with its cells
const COLUMNS = [
  { label: "Company", width: "w-[22.33%]", headerPadding: "pl-[46px]" },
  { label: "Role", width: "w-[26.92%]", headerPadding: "pl-7" },
  { label: "Match Score", width: "w-[17.97%]", headerPadding: "pl-[45px]" },
  { label: "Salary Est.", width: "w-[17.48%]", headerPadding: "pl-[23px]" },
  { label: "Date Found", width: "w-[15.3%]", headerPadding: "pl-5" },
];

type Props = {
  jobs: JobListItem[];
  /** The filters, sort and page shown, which each job's address keeps */
  view: JobListView;
  /** Why the list is empty, shown in place of the rows */
  emptyMessage: ReactNode;
  /** Printed under the rows, inside the same card. Left out when there are no jobs */
  children: ReactNode;
};

export function JobsTable({ jobs, view, emptyMessage, children }: Props) {
  return (
    <section
      aria-label="Jobs"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] table-fixed text-left text-sm">
          <colgroup>
            {COLUMNS.map((column) => (
              <col key={column.label} className={column.width} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-surface-secondary">
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={`h-12 text-xs font-semibold tracking-wider text-text-secondary uppercase ${column.headerPadding}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const href = jobDetailsUrl(job.id, view);
              // Every cell opens the job. A row cannot be a link, and Safari cannot stretch one
              // across it, so the other cells are covered one by one
              const cover = (
                <Link
                  href={href}
                  tabIndex={-1}
                  aria-hidden
                  className="absolute inset-0"
                />
              );

              return (
                <tr
                  key={job.id}
                  className="border-b border-border hover:bg-surface-secondary"
                >
                  <td className="relative h-[64.75px] pr-4 pl-11">
                    {cover}
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border-light bg-surface-neutral">
                        <Building2
                          aria-hidden
                          className="size-4 text-text-secondary"
                        />
                      </span>
                      <span className="min-w-0 font-semibold wrap-break-word text-text-primary">
                        {job.company}
                      </span>
                    </div>
                  </td>
                  <td className="relative pr-4 pl-6 font-medium text-text-dark">
                    {/* The one link keyboards and screen readers get */}
                    <Link href={href} className="after:absolute after:inset-0">
                      {job.title}
                    </Link>
                  </td>
                  <td className="relative pr-4 pl-6">
                    {cover}
                    {job.matchScore === null ? (
                      <span className="text-text-muted">Not scored</span>
                    ) : (
                      <MatchScoreBar score={job.matchScore} />
                    )}
                  </td>
                  <td className="relative pr-4 pl-6 text-text-label">
                    {cover}
                    {job.salary ?? (
                      <span className="text-text-muted">Not listed</span>
                    )}
                  </td>
                  <td className="relative pr-4 pl-6 text-text-secondary">
                    {cover}
                    {job.foundAt}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {jobs.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-text-muted">
          {emptyMessage}
        </p>
      ) : (
        <>
          {children}
          <p className="flex justify-end border-t border-border px-4 py-2 sm:px-6">
            <AdzunaCredit />
          </p>
        </>
      )}
    </section>
  );
}
