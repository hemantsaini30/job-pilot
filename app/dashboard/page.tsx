import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PostHogIdentify } from "@/components/analytics/PostHogIdentify";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { AnalyticsChart } from "@/components/dashboard/AnalyticsChart";
import { CompanyResearchChart } from "@/components/dashboard/CompanyResearchChart";
import { JobsFoundChart } from "@/components/dashboard/JobsFoundChart";
import { MatchScoreChart } from "@/components/dashboard/MatchScoreChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import {
  buildStats,
  readCharts,
  readJobFigures,
  readRecentActivity,
} from "@/lib/dashboard";
import { EMPTY_PROFILE, getCompletion } from "@/lib/profile";
import { createSupabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = {
  title: "Dashboard | JobPilot",
};

async function DashboardContent() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  const userId = data.claims.sub;
  // Not awaited here: PostHog is slower than the database, so the charts stream in on their own
  const charts = readCharts(userId);
  const [{ data: row, error }, jobs, activity] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    readJobFigures(supabase, userId),
    readRecentActivity(supabase, userId),
  ]);

  if (error) console.error("[app/dashboard]", error);

  // A profile that could not be read is not reported as incomplete
  const completion = error ? null : getCompletion(row ?? EMPTY_PROFILE);

  return (
    <>
      <PostHogIdentify userId={userId} />
      {completion && completion.missingFields.length > 0 ? (
        <CompletionIndicator {...completion} profileHref="/profile" />
      ) : (
        <h1 className="sr-only">Dashboard</h1>
      )}
      <StatsBar stats={buildStats(jobs)} />
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity items={activity} />
        <AnalyticsChart
          title="Company Research Activity"
          columns={["Day", "Companies researched"]}
          emptyMessage="No company research in the last 7 days."
          heightClass="h-[338px]"
          charts={charts}
          series="research"
          chart={CompanyResearchChart}
        />
      </div>
      {/* The score chart's five labels need the width, so the cards stack until xl */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="grid min-w-0 xl:col-span-2">
          <AnalyticsChart
            title="Jobs Found Over Time"
            columns={["Day", "Jobs found"]}
            emptyMessage="No new jobs found in the last 30 days."
            charts={charts}
            series="jobsFound"
            chart={JobsFoundChart}
          />
        </div>
        <AnalyticsChart
          title="Match Score Distribution"
          columns={["Match score", "Jobs"]}
          emptyMessage="No jobs scored 50% or more yet."
          charts={charts}
          series="matchScores"
          chart={MatchScoreChart}
        />
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <AppNavbar />
      {/* The design's side margins are 49px and 55px. Its headings need opsz off to match */}
      <main className="flex-1 px-4 pt-8 pb-3.5 [font-optical-sizing:none] md:px-8 lg:pr-[55px] lg:pl-[49px]">
        <div className="mx-auto flex w-full max-w-[1336px] flex-col gap-[25px]">
          <Suspense
            fallback={<p className="text-sm text-text-muted">Loading...</p>}
          >
            <DashboardContent />
          </Suspense>
        </div>
        {/* Not in the design: it sits in the bottom margin, so nothing else moves */}
        <div className="mx-auto mt-4 flex w-full max-w-[1336px] justify-end">
          <SignOutButton variant="link" />
        </div>
      </main>
    </>
  );
}
