import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { AppNavbar } from "@/components/layout/AppNavbar";
import {
  companyOrTitleContains,
  jobListUrl,
  JOBS_PER_PAGE,
  readJobListView,
} from "@/lib/job-list";
import { createSupabaseServer } from "@/lib/supabase-server";
import { formatTimeAgo, MATCH_THRESHOLD } from "@/lib/utils";
import type { JobListItem, JobListView } from "@/types";

export const metadata: Metadata = {
  title: "Find Jobs | JobPilot",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** One page of the user's jobs as the view asks for it, with the count of all that match */
async function fetchJobs(userId: string, view: JobListView) {
  const supabase = await createSupabaseServer();
  let request = supabase
    .from("jobs")
    .select("id, company, title, match_score, salary, found_at", {
      count: "exact",
    })
    .eq("user_id", userId);

  if (view.query) request = request.or(companyOrTitleContains(view.query));
  // A job without a score is neither a high nor a low match
  if (view.match === "high") {
    request = request.gte("match_score", MATCH_THRESHOLD);
  }
  if (view.match === "low") {
    request = request.lt("match_score", MATCH_THRESHOLD);
  }

  // Every job from one search has the same found_at, so the date sorts list each search best first
  const byScore = { ascending: false, nullsFirst: false };
  request =
    view.sort === "score"
      ? request
          .order("match_score", byScore)
          .order("found_at", { ascending: false })
      : request
          .order("found_at", { ascending: view.sort === "oldest" })
          .order("match_score", byScore);

  const from = (view.page - 1) * JOBS_PER_PAGE;
  // The id settles ties, so a job cannot appear on two pages
  return request.order("id").range(from, from + JOBS_PER_PAGE - 1);
}

async function FindJobsContent({ searchParams }: Props) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  const view = readJobListView(await searchParams);
  const { data: rows, count, error } = await fetchJobs(data.claims.sub, view);

  // A page past the end, from an old or edited address. The database answers with an empty page or
  // an error, and that error cannot be told apart: PostgREST 14.0 cuts its reply short
  if (view.page > 1 && (error || rows.length === 0)) {
    redirect(jobListUrl({ ...view, page: 1 }));
  }

  if (error) {
    console.error("[app/find-jobs]", error);
    return (
      <>
        <SearchControls />
        <section
          role="alert"
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <h2 className="text-base font-semibold text-text-primary">
            Could not load your jobs
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Please refresh the page to try again.
          </p>
        </section>
      </>
    );
  }

  const jobs: JobListItem[] = rows.map((row) => ({
    id: row.id,
    company: row.company,
    title: row.title,
    matchScore: row.match_score,
    salary: row.salary,
    foundAt: formatTimeAgo(row.found_at),
  }));
  const total = count ?? jobs.length;
  const from = (view.page - 1) * JOBS_PER_PAGE + 1;
  const isFiltered = view.query !== "" || view.match !== "all";

  return (
    <>
      <SearchControls />
      <JobFilters view={view} />
      <JobsTable
        jobs={jobs}
        view={view}
        emptyMessage={
          isFiltered ? (
            <>
              No jobs match these filters.{" "}
              <Link
                href={jobListUrl({
                  ...view,
                  query: "",
                  match: "all",
                  page: 1,
                })}
                scroll={false}
                className="font-semibold text-accent hover:opacity-80"
              >
                Clear filters
              </Link>
            </>
          ) : (
            "No jobs yet. Search above to find some."
          )
        }
      >
        <JobsPagination
          view={view}
          from={from}
          to={from + jobs.length - 1}
          total={total}
          lastPage={Math.ceil(total / JOBS_PER_PAGE)}
        />
      </JobsTable>
    </>
  );
}

export default function FindJobsPage({ searchParams }: Props) {
  return (
    <>
      <AppNavbar />
      <main className="flex-1 px-4 py-8 md:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1332px] flex-col gap-6">
          <h1 className="sr-only">Find Jobs</h1>
          <Suspense
            fallback={<p className="text-sm text-text-muted">Loading...</p>}
          >
            <FindJobsContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}
