"use client";

import { ChevronDown, LoaderCircle, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useOptimistic,
  useRef,
  useTransition,
  type ChangeEvent,
  type SubmitEvent,
} from "react";

import { jobListUrl, readJobListView } from "@/lib/job-list";
import type { JobListView } from "@/types";

const SELECT_CLASS =
  "h-[34px] w-full cursor-pointer appearance-none rounded-md border border-border bg-surface pr-7 pl-3 text-sm font-medium shadow-sm outline-hidden focus:border-accent focus:ring-1 focus:ring-accent";

const CHEVRON_CLASS =
  "pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2";

const ICON_CLASS =
  "pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-text-muted";

/** How long to wait after the last keystroke before filtering */
const TYPING_DELAY_MS = 300;

type Props = {
  view: JobListView;
};

export function JobFilters({ view }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // The dropdowns show a new choice at once, while the list is still loading
  const [chosen, setChosen] = useOptimistic(view);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Follows the address after Back or "Clear filters", without overwriting what is being typed
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) {
      input.current.value = view.query;
    }
  }, [view.query]);

  function apply(change: Partial<JobListView>): void {
    window.clearTimeout(timer.current);
    const next = {
      ...chosen,
      query: input.current?.value.trim() ?? chosen.query,
      ...change,
      page: 1,
    };

    startTransition(() => {
      setChosen(next);
      router.replace(jobListUrl(next), { scroll: false });
    });
  }

  function handleType(event: ChangeEvent<HTMLInputElement>): void {
    const query = event.target.value.trim();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => apply({ query }), TYPING_DELAY_MS);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    apply({});
  }

  return (
    <section
      aria-label="Filter and sort jobs"
      aria-busy={isPending}
      className="flex flex-col rounded-2xl border border-border bg-surface shadow-sm sm:flex-row sm:items-center sm:pr-4"
    >
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative flex flex-1"
      >
        {isPending ? (
          <LoaderCircle aria-hidden className={`${ICON_CLASS} animate-spin`} />
        ) : (
          <Search aria-hidden className={ICON_CLASS} />
        )}
        <input
          ref={input}
          type="search"
          defaultValue={view.query}
          onChange={handleType}
          maxLength={100}
          aria-label="Filter by company or role"
          placeholder="Filter by company or role..."
          className="h-[52px] w-full min-w-0 rounded-2xl pr-4 pl-11 text-sm text-text-primary outline-hidden placeholder:text-text-primary/50 focus:ring-1 focus:ring-accent focus:ring-inset"
        />
      </form>

      <div className="flex gap-2 px-4 pb-4 sm:border-l sm:border-border sm:p-0 sm:pl-4">
        <span className="relative flex w-[122px]">
          <select
            aria-label="Filter by match"
            value={chosen.match}
            onChange={(event) =>
              apply({
                match: readJobListView({ match: event.target.value }).match,
              })
            }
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
            value={chosen.sort}
            onChange={(event) =>
              apply({
                sort: readJobListView({ sort: event.target.value }).sort,
              })
            }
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
