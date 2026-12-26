import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { jobListUrl } from "@/lib/job-list";
import type { JobListView } from "@/types";

const BUTTON_CLASS =
  "flex h-[34px] items-center justify-center rounded-md border text-sm font-medium shadow-sm";

const IDLE_CLASS = `${BUTTON_CLASS} border-border bg-surface text-text-label hover:bg-surface-secondary`;

const DISABLED_CLASS = `${BUTTON_CLASS} border-border bg-surface text-text-muted`;

const CURRENT_CLASS = `${BUTTON_CLASS} border-accent-light bg-accent-muted text-accent`;

// Phones show arrows in place of the words, so the row does not wrap
const STEP_CLASS = "w-8 sm:w-auto sm:px-3";
const STEP_ICON_CLASS = "size-4 sm:hidden";
const STEP_TEXT_CLASS = "sr-only sm:not-sr-only";

type Props = {
  view: JobListView;
  from: number;
  to: number;
  total: number;
  lastPage: number;
};

/** The first and last page and the three around the current one, with null for each gap */
function pageNumbers(current: number, last: number): (number | null)[] {
  if (last <= 5) {
    return Array.from({ length: last }, (_, index) => index + 1);
  }

  const start = Math.min(Math.max(current - 1, 1), last - 2);
  const shown = [...new Set([1, start, start + 1, start + 2, last])];

  return shown.flatMap((page, index) =>
    index > 0 && page - shown[index - 1] > 1 ? [null, page] : [page],
  );
}

export function JobsPagination({ view, from, to, total, lastPage }: Props) {
  const href = (page: number): string => jobListUrl({ ...view, page });
  const previous = (
    <>
      <ChevronLeft aria-hidden className={STEP_ICON_CLASS} />
      <span className={STEP_TEXT_CLASS}>Previous</span>
    </>
  );
  const next = (
    <>
      <span className={STEP_TEXT_CLASS}>Next</span>
      <ChevronRight aria-hidden className={STEP_ICON_CLASS} />
    </>
  );

  return (
    <div className="flex flex-col items-center gap-3 bg-surface-secondary/50 px-4 py-4 sm:flex-row sm:justify-between sm:px-6">
      <p className="text-sm text-text-secondary">
        Showing <span className="font-semibold text-text-primary">{from}</span>{" "}
        to <span className="font-semibold text-text-primary">{to}</span> of{" "}
        <span className="font-semibold text-text-primary">{total}</span> results
      </p>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-center gap-1 sm:gap-2"
      >
        {view.page === 1 ? (
          <span
            aria-disabled="true"
            className={`${DISABLED_CLASS} ${STEP_CLASS}`}
          >
            {previous}
          </span>
        ) : (
          <Link
            href={href(view.page - 1)}
            className={`${IDLE_CLASS} ${STEP_CLASS}`}
          >
            {previous}
          </Link>
        )}
        {pageNumbers(view.page, lastPage).map((page, index) =>
          page === null ? (
            <span
              key={`gap-${index}`}
              aria-hidden
              className="w-5 text-center text-sm text-text-muted sm:w-[30px]"
            >
              ...
            </span>
          ) : (
            <Link
              key={page}
              href={href(page)}
              aria-label={`Page ${page}`}
              aria-current={page === view.page ? "page" : undefined}
              className={`${page === view.page ? CURRENT_CLASS : IDLE_CLASS} w-8 sm:w-[34px]`}
            >
              {page}
            </Link>
          ),
        )}
        {view.page >= lastPage ? (
          <span
            aria-disabled="true"
            className={`${DISABLED_CLASS} ${STEP_CLASS}`}
          >
            {next}
          </span>
        ) : (
          <Link
            href={href(view.page + 1)}
            className={`${IDLE_CLASS} ${STEP_CLASS}`}
          >
            {next}
          </Link>
        )}
      </nav>
    </div>
  );
}
