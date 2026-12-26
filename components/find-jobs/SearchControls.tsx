import { Search, Sparkles } from "lucide-react";

import { LABEL_CLASS } from "@/components/profile/field-styles";

const INPUT_CLASS =
  "h-[42px] w-full min-w-0 rounded-lg border border-border bg-surface pr-4 text-sm text-text-primary shadow-sm outline-hidden placeholder:text-text-primary/50 focus:border-accent focus:ring-1 focus:ring-accent";

type Props = {
  resultMessage: string;
};

export function SearchControls({ resultMessage }: Props) {
  return (
    <section
      aria-label="Search for jobs"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={LABEL_CLASS}>Job Title</span>
          <span className="relative flex">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              placeholder="Frontend Engineer"
              className={`${INPUT_CLASS} pl-9`}
            />
          </span>
        </label>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={LABEL_CLASS}>Location</span>
          <input
            type="text"
            placeholder="Remote, New York..."
            className={`${INPUT_CLASS} pl-4`}
          />
        </label>
        <button
          type="button"
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-accent-foreground shadow-sm hover:opacity-90 md:w-[137px]"
        >
          <Search aria-hidden className="size-4" />
          Find Jobs
        </button>
      </div>

      <p
        role="status"
        className="flex min-h-[45px] items-center gap-2 rounded-md border border-success-light bg-success-lightest px-3 py-2 text-sm font-medium text-success-foreground"
      >
        <Sparkles aria-hidden className="size-4 shrink-0 text-success-alt" />
        {resultMessage}
      </p>
    </section>
  );
}
