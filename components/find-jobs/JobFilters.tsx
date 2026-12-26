import { ChevronDown, Search } from "lucide-react";

const SELECT_CLASS =
  "h-[34px] w-full cursor-pointer appearance-none rounded-md border border-border bg-surface pr-7 pl-3 text-sm font-medium shadow-sm outline-hidden focus:border-accent focus:ring-1 focus:ring-accent";

const CHEVRON_CLASS =
  "pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2";

export function JobFilters() {
  return (
    <section
      aria-label="Filter and sort jobs"
      className="flex flex-col rounded-2xl border border-border bg-surface shadow-sm sm:flex-row sm:items-center sm:pr-4"
    >
      <label className="relative flex flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          aria-label="Filter by company or role"
          placeholder="Filter by company or role..."
          className="h-[52px] w-full min-w-0 rounded-2xl pr-4 pl-11 text-sm text-text-primary outline-hidden placeholder:text-text-primary/50 focus:ring-1 focus:ring-accent focus:ring-inset"
        />
      </label>

      <div className="flex gap-2 px-4 pb-4 sm:border-l sm:border-border sm:p-0 sm:pl-4">
        <span className="relative flex w-[122px]">
          <select
            aria-label="Filter by match"
            className={`${SELECT_CLASS} text-text-darkest`}
          >
            <option value="all">All Matches</option>
            <option value="high">High Match</option>
            <option value="low">Low Match</option>
          </select>
          <ChevronDown
            aria-hidden
            className={`${CHEVRON_CLASS} text-text-darkest`}
          />
        </span>
        <span className="relative flex w-[133px]">
          <select
            aria-label="Sort jobs"
            className={`${SELECT_CLASS} text-text-label`}
          >
            <option value="score">Match Score</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <ChevronDown
            aria-hidden
            className={`${CHEVRON_CLASS} text-text-label`}
          />
        </span>
      </div>
    </section>
  );
}
