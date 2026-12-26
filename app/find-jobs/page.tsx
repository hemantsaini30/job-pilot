import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { createSupabaseServer } from "@/lib/supabase-server";
import { formatTimeAgo } from "@/lib/utils";
import type { JobListItem } from "@/types";

export const metadata: Metadata = {
  title: "Find Jobs | JobPilot",
};

const PAGE_SIZE = 20;

/** The page numbers to offer, with null standing for the ones skipped */
function pageNumbers(lastPage: number): (number | null)[] {
  if (lastPage <= 5) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }
  return [1, 2, 3, null, lastPage];
}

async function FindJobsContent() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  // Every job from one search has the same found_at, so this lists the latest search best first
  const {
    data: rows,
    count,
    error,
  } = await supabase
    .from("jobs")
    .select("id, company, title, match_score, salary, found_at", {
      count: "exact",
    })
    .eq("user_id", data.claims.sub)
    .order("found_at", { ascending: false })
    .order("match_score", { ascending: false, nullsFirst: false })
    .order("id")
    .limit(PAGE_SIZE);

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
  const lastPage = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <SearchControls />
      <JobFilters />
      <JobsTable jobs={jobs}>
        <JobsPagination
          from={1}
          to={jobs.length}
          total={total}
          currentPage={1}
          lastPage={lastPage}
          pages={pageNumbers(lastPage)}
        />
      </JobsTable>
    </>
  );
}

export default function FindJobsPage() {
  return (
    <>
      <AppNavbar />
      <main className="flex-1 px-4 py-8 md:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1332px] flex-col gap-6">
          <h1 className="sr-only">Find Jobs</h1>
          <Suspense
            fallback={<p className="text-sm text-text-muted">Loading...</p>}
          >
            <FindJobsContent />
          </Suspense>
        </div>
      </main>
    </>
  );
}
