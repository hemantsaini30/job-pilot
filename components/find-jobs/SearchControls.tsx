"use client";

import { Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";

import { LABEL_CLASS } from "@/components/profile/field-styles";
import { jobListUrl } from "@/lib/job-list";
import type { JobSearchSummary } from "@/types";

const INPUT_CLASS =
  "h-[42px] w-full min-w-0 rounded-lg border border-border bg-surface pr-4 text-sm text-text-primary shadow-sm outline-hidden placeholder:text-text-primary/50 focus:border-accent focus:ring-1 focus:ring-accent";

const FAILED = "Could not search for jobs right now. Please try again.";

function describe({ found, saved, strong, country }: JobSearchSummary): string {
  if (found === 0) {
    return `No jobs found in ${country}. Try a different title or location.`;
  }

  const count = `Found ${found} ${found === 1 ? "job" : "jobs"}`;
  if (saved === 0) {
    return `${count}. ${found === 1 ? "It was" : "They were"} already in your list.`;
  }

  const outcome =
    strong === 0
      ? `${count}. None of the new ones is a strong match.`
      : `${count} and saved ${strong} strong ${strong === 1 ? "match" : "matches"}.`;

  const known = found - saved;
  return known === 0
    ? outcome
    : `${outcome} ${known} ${known === 1 ? "was" : "were"} already in your list.`;
}

export function SearchControls() {
  const router = useRouter();
  const [isSearching, startSearch] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);

    setMessage(null);
    setError(null);

    startSearch(async () => {
      try {
        const response = await fetch("/api/agent/find", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobTitle: fields.get("jobTitle"),
            location: fields.get("location"),
          }),
        });
        const result: {
          success: boolean;
          data?: JobSearchSummary;
          error?: string;
        } = await response.json();

        if (!result.success || !result.data) {
          setError(result.error ?? FAILED);
          return;
        }
        setMessage(describe(result.data));
        // New jobs can rank below older ones by score, so show them where they are sure to be seen
        if (result.data.saved > 0) {
          router.replace(
            jobListUrl({ query: "", match: "all", sort: "newest", page: 1 }),
            { scroll: false },
          );
        }
        router.refresh();
      } catch (error) {
        console.error("[SearchControls]", error);
        setError(FAILED);
      }
    });
  }

  return (
    <section
      aria-label="Search for jobs"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-sm"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 md:flex-row md:items-end"
      >
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={LABEL_CLASS}>Job Title</span>
          <span className="relative flex">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              name="jobTitle"
              required
              maxLength={100}
              placeholder="Frontend Engineer"
              className={`${INPUT_CLASS} pl-9`}
            />
          </span>
        </label>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={LABEL_CLASS}>Location</span>
          <input
            type="text"
            name="location"
            maxLength={100}
            placeholder="Remote, New York..."
            className={`${INPUT_CLASS} pl-4`}
          />
        </label>
        <button
          type="submit"
          disabled={isSearching}
          className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-accent-foreground shadow-sm hover:opacity-90 disabled:cursor-default disabled:opacity-60 md:w-[137px]"
        >
          <Search aria-hidden className="size-4" />
          {isSearching ? "Searching..." : "Find Jobs"}
        </button>
      </form>

      {message && (
        <p
          role="status"
          className="flex min-h-[45px] items-center gap-2 rounded-md border border-success-light bg-success-lightest px-3 py-2 text-sm font-medium text-success-foreground"
        >
          <Sparkles aria-hidden className="size-4 shrink-0 text-success-alt" />
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </section>
  );
}
