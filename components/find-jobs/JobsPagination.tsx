const BUTTON_CLASS =
  "flex h-[34px] items-center justify-center rounded-md border text-sm font-medium shadow-sm";

const IDLE_CLASS = `${BUTTON_CLASS} border-border bg-surface text-text-label enabled:hover:bg-surface-secondary disabled:text-text-muted`;

const CURRENT_CLASS = `${BUTTON_CLASS} border-accent-light bg-accent-muted text-accent`;

type Props = {
  from: number;
  to: number;
  total: number;
  currentPage: number;
  lastPage: number;
  /** The page numbers to offer, with null where some are skipped */
  pages: (number | null)[];
};

export function JobsPagination({
  from,
  to,
  total,
  currentPage,
  lastPage,
  pages,
}: Props) {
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
        <button
          type="button"
          disabled={currentPage === 1}
          className={`${IDLE_CLASS} px-3`}
        >
          Previous
        </button>
        {pages.map((page, index) =>
          page === null ? (
            <span
              key={`gap-${index}`}
              aria-hidden
              className="w-5 text-center sm:w-[30px] text-sm text-text-muted"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              className={`${page === currentPage ? CURRENT_CLASS : IDLE_CLASS} w-8 sm:w-[34px]`}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={currentPage === lastPage}
          className={`${IDLE_CLASS} px-3`}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
