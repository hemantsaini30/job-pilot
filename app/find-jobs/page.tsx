import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { JobListItem } from "@/types";

export const metadata: Metadata = {
  title: "Find Jobs | JobPilot",
};

// Mock data from the design, until search (feature 10) and the list controls (11) are built
const MOCK_JOBS: JobListItem[] = [
  {
    id: "vercel",
    company: "Vercel",
    title: "Senior Frontend Engineer",
    matchScore: 94,
    salary: "$160k - $200k",
    foundAt: "2 hours ago",
  },
  {
    id: "stripe",
    company: "Stripe",
    title: "Staff UI Engineer",
    matchScore: 88,
    salary: "$180k - $240k",
    foundAt: "Yesterday",
  },
  {
    id: "linear",
    company: "Linear",
    title: "Product Engineer",
    matchScore: 96,
    salary: "$150k - $190k",
    foundAt: "Yesterday",
  },
  {
    id: "notion",
    company: "Notion",
    title: "Frontend Developer",
    matchScore: 72,
    salary: "$130k - $170k",
    foundAt: "2 days ago",
  },
  {
    id: "openai",
    company: "OpenAI",
    title: "Design Engineer",
    matchScore: 91,
    salary: "$200k - $280k",
    foundAt: "3 days ago",
  },
  {
    id: "figma",
    company: "Figma",
    title: "Software Engineer, Editor",
    matchScore: 85,
    salary: "$170k - $220k",
    foundAt: "4 days ago",
  },
];

async function FindJobsContent() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  return (
    <>
      <SearchControls resultMessage="Found 8 jobs and saved 4 strong matches." />
      <JobFilters />
      <JobsTable jobs={MOCK_JOBS}>
        <JobsPagination
          from={1}
          to={6}
          total={24}
          currentPage={1}
          lastPage={8}
          pages={[1, 2, 3, null, 8]}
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
