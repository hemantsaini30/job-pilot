import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { AdzunaCredit } from "@/components/find-jobs/AdzunaCredit";
import { BackToJobs } from "@/components/job-details/BackToJobs";
import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import { JobActions } from "@/components/job-details/JobActions";
import { JobDescription } from "@/components/job-details/JobDescription";
import { JobInfo } from "@/components/job-details/JobInfo";
import { MatchScore } from "@/components/job-details/MatchScore";
import { AccountNavbar } from "@/components/layout/AccountNavbar";
import { parseDossier } from "@/lib/dossier";
import { jobListUrl, readJobListView } from "@/lib/job-list";
import { createSupabaseServer } from "@/lib/supabase-server";
import { formatTimeAgo } from "@/lib/utils";
import type { JobDetails } from "@/types";

export const metadata: Metadata = {
  title: "Job Details | JobPilot",
};

type Props = {
  params: Promise<{ id: string }>;
  /** The Find Jobs view the user came from */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function toJobType(value: string | null): JobDetails["jobType"] {
  return value === "fulltime" || value === "parttime" || value === "contract"
    ? value
    : null;
}

// The credit links to the Adzuna site the advert came from
function adzunaSite(url: string | null): string | undefined {
  const origin = url && URL.canParse(url) ? new URL(url).origin : "";
  return /^https:\/\/www\.adzuna\.[a-z.]+$/.test(origin) ? origin : undefined;
}

async function JobDetailsContent({ params }: Pick<Props, "params">) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  const { id } = await params;
  // The database answers anything else with an error, not with "no such job"
  if (!z.guid().safeParse(id).success) notFound();

  const { data: row, error } = await supabase
    .from("jobs")
    .select(
      "title, company, location, salary, job_type, found_at, match_score, match_reason, matched_skills, missing_skills, about_role, source_url, external_apply_url, company_research",
    )
    .eq("id", id)
    .eq("user_id", data.claims.sub)
    .maybeSingle();

  if (error) {
    console.error("[app/find-jobs/[id]]", error);
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <h1 className="text-base font-semibold text-text-primary">
          Could not load this job
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Please refresh the page to try again.
        </p>
      </section>
    );
  }
  if (!row) notFound();

  const job: JobDetails = {
    title: row.title,
    company: row.company,
    location: row.location || null,
    salary: row.salary || null,
    jobType: toJobType(row.job_type),
    foundAt: formatTimeAgo(row.found_at),
    matchScore: row.match_score,
    matchReason: row.match_reason || null,
    matchedSkills: row.matched_skills,
    missingSkills: row.missing_skills,
    description: row.about_role || null,
    postUrl: row.source_url || row.external_apply_url,
    applyUrl: row.external_apply_url || row.source_url,
  };

  return (
    <>
      <JobInfo job={job} />
      <MatchScore job={job} />
      <JobDescription description={job.description} postUrl={job.postUrl} />
      <CompanyResearch
        jobId={id}
        company={job.company}
        dossier={parseDossier(row.company_research)}
      />
      <div className="flex flex-col gap-2">
        {job.applyUrl && (
          <JobActions company={job.company} applyUrl={job.applyUrl} />
        )}
        <div className="flex justify-end">
          <AdzunaCredit href={adzunaSite(job.postUrl)} />
        </div>
      </div>
    </>
  );
}

export default function JobDetailsPage({ params, searchParams }: Props) {
  return (
    <>
      <AccountNavbar activeHref="/find-jobs" />
      {/* The design sets its headings at Inter's text width, not the tighter optical size */}
      <main className="flex-1 px-4 pt-8 pb-12 [font-optical-sizing:none] md:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[796px]">
          <Suspense fallback={<BackToJobs />}>
            {searchParams.then((query) => (
              <BackToJobs href={jobListUrl(readJobListView(query))} />
            ))}
          </Suspense>
          <div className="mt-7 flex flex-col gap-6">
            <Suspense
              fallback={<p className="text-sm text-text-muted">Loading...</p>}
            >
              <JobDetailsContent params={params} />
            </Suspense>
          </div>
        </div>
      </main>
    </>
  );
}
