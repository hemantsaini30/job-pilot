import { Building2 } from "lucide-react";
import type { ReactNode } from "react";

import { MatchScoreBar } from "@/components/find-jobs/MatchScoreBar";
import type { JobListItem } from "@/types";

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
  /** Why the list is empty, shown in place of the rows */
  emptyMessage: ReactNode;
  /** Printed under the rows, inside the same card. Left out when there are no jobs */
  children: ReactNode;
};

export function JobsTable({ jobs, emptyMessage, children }: Props) {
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
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b border-border hover:bg-surface-secondary"
              >
                <td className="h-[64.75px] pr-4 pl-11">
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
                <td className="pr-4 pl-6 font-medium text-text-dark">
                  {job.title}
                </td>
                <td className="pr-4 pl-6">
                  {job.matchScore === null ? (
                    <span className="text-text-muted">Not scored</span>
                  ) : (
                    <MatchScoreBar score={job.matchScore} />
                  )}
                </td>
                <td className="pr-4 pl-6 text-text-label">
                  {job.salary ?? (
                    <span className="text-text-muted">Not listed</span>
                  )}
                </td>
                <td className="pr-4 pl-6 text-text-secondary">{job.foundAt}</td>
              </tr>
            ))}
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
          {/* Adzuna's terms require this credit, at least 116 by 23 pixels */}
          <p className="flex justify-end border-t border-border px-4 py-2 sm:px-6">
            <a
              href="https://www.adzuna.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[23px] min-w-[116px] items-center justify-end text-xs font-medium text-text-secondary hover:text-accent"
            >
              Jobs by Adzuna
            </a>
          </p>
        </>
      )}
    </section>
  );
}
