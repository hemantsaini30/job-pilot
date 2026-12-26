import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { queryPostHog } from "@/lib/posthog-query";
import { formatTimeAgo } from "@/lib/utils";
import type {
  ActivityItem,
  ChartPoint,
  DashboardCharts,
  DashboardStat,
} from "@/types";
import type { Database, Tables } from "@/types/database";

const PAGE_SIZE = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const NO_VALUE = "—";
const ACTIVITY_LIMIT = 5;
const JOBS_FOUND_DAYS = 30;
const RESEARCH_DAYS = 7;
// Each range starts at ten times its number, and the last one includes 100
const SCORE_BANDS = [5, 6, 7, 8, 9];

type JobFigures = Pick<
  Tables<"jobs">,
  "match_score" | "found_at" | "company_researched_at"
>;

/** Every one of the user's jobs, with only what the stats need. null when they could not be read */
export async function readJobFigures(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<JobFigures[] | null> {
  const jobs: JobFigures[] = [];

  // One request returns a limited number of rows, and the database is not set up to average them
  for (;;) {
    const { data, count, error } = await supabase
      .from("jobs")
      .select("match_score, found_at, company_researched_at", { count: "exact" })
      .eq("user_id", userId)
      .order("id")
      .range(jobs.length, jobs.length + PAGE_SIZE - 1);

    if (error) {
      console.error("[lib/dashboard]", error);
      return null;
    }

    jobs.push(...data);
    if (data.length === 0 || jobs.length >= (count ?? 0)) return jobs;
  }
}

/** The mean of the jobs that have a score, rounded. null when none has one */
function averageScore(jobs: JobFigures[]): number | null {
  const scores = jobs.flatMap(({ match_score }) => match_score ?? []);
  if (scores.length === 0) return null;

  const total = scores.reduce((sum, score) => sum + score, 0);
  return Math.round(total / scores.length);
}

/**
 * The dashboard's four figures. A change compares the last 7 days with the 7 before them, and is
 * left out when those earlier days have nothing to compare with
 */
export function buildStats(
  jobs: JobFigures[] | null,
  now: number = Date.now(),
): DashboardStat[] {
  const all = jobs ?? [];
  const age = ({ found_at }: JobFigures): number => now - Date.parse(found_at);
  const thisWeek = all.filter((job) => age(job) < WEEK_MS);
  const lastWeek = all.filter(
    (job) => age(job) >= WEEK_MS && age(job) < 2 * WEEK_MS,
  );

  const average = averageScore(all);
  const thisAverage = averageScore(thisWeek);
  const lastAverage = averageScore(lastWeek);

  const jobsTrend =
    lastWeek.length > 0
      ? Math.round(
          ((thisWeek.length - lastWeek.length) / lastWeek.length) * 100,
        )
      : undefined;
  // The rate is already a percentage, so its change is the difference in points
  const averageTrend =
    thisAverage !== null && lastAverage !== null
      ? thisAverage - lastAverage
      : undefined;

  const stats: DashboardStat[] = [
    {
      label: "Total Jobs Found",
      value: all.length.toLocaleString("en-US"),
      trend: jobsTrend,
      note: jobsTrend === undefined ? "All time" : "vs last week",
    },
    {
      label: "Avg. Match Rate",
      value: average === null ? NO_VALUE : `${average}%`,
      trend: averageTrend,
      note:
        averageTrend !== undefined
          ? "vs last week"
          : average === null
            ? "No scored jobs yet"
            : "All scored jobs",
    },
    {
      label: "Companies Researched",
      value: all
        .filter((job) => job.company_researched_at !== null)
        .length.toLocaleString("en-US"),
      note: "Total researched",
    },
    {
      label: "Jobs This Week",
      value: thisWeek.length.toLocaleString("en-US"),
      note: "New this week",
    },
  ];

  // A failed read must not look like an account with no jobs
  if (jobs === null) {
    return stats.map(({ label }) => ({
      label,
      value: NO_VALUE,
      note: "Could not load",
    }));
  }

  return stats;
}

/**
 * The newest finished searches and company research, newest first. null when either could not be
 * read, so a partial list is not shown as the whole
 */
export async function readRecentActivity(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<ActivityItem[] | null> {
  const [runs, research] = await Promise.all([
    supabase
      .from("agent_runs")
      .select("id, job_title_searched, jobs_found, started_at")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("started_at", { ascending: false })
      .limit(ACTIVITY_LIMIT),
    supabase
      .from("jobs")
      .select("id, company, company_researched_at")
      .eq("user_id", userId)
      .not("company_researched_at", "is", null)
      .order("company_researched_at", { ascending: false })
      .limit(ACTIVITY_LIMIT),
  ]);

  if (runs.error || research.error) {
    console.error("[lib/dashboard]", runs.error ?? research.error);
    return null;
  }

  const entries = [
    ...runs.data.map((run) => ({
      id: run.id,
      tone: "success" as const,
      title: `Found ${run.jobs_found} ${run.jobs_found === 1 ? "job" : "jobs"} for ${run.job_title_searched}`,
      at: run.started_at,
    })),
    ...research.data.flatMap((job) =>
      job.company_researched_at
        ? {
            id: job.id,
            tone: "info" as const,
            title: `Researched ${job.company}`,
            at: job.company_researched_at,
          }
        : [],
    ),
  ];

  return entries
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, ACTIVITY_LIMIT)
    .map(({ at, ...entry }) => ({
      ...entry,
      // The design shortens minutes: "10 mins ago"
      time: formatTimeAgo(at).replace("minute", "min"),
    }));
}

// One query for the three charts, because PostHog runs only three at a time for the whole project.
// Days are in UTC. Researching a job again the same day counts it once
const CHARTS_QUERY = `
SELECT 'jobsFound' AS chart, toString(toDate(toTimeZone(timestamp, 'UTC'))) AS bucket, count() AS total
FROM events
WHERE event = 'job_found' AND distinct_id = {userId}
  AND timestamp >= toStartOfDay(now(), 'UTC') - INTERVAL ${JOBS_FOUND_DAYS - 1} DAY
GROUP BY bucket
LIMIT 100
UNION ALL
SELECT 'matchScores' AS chart, toString(least(intDiv(toInt(properties.matchScore), 10), 9)) AS bucket, count() AS total
FROM events
WHERE event = 'job_found' AND distinct_id = {userId} AND toInt(properties.matchScore) >= 50
GROUP BY bucket
LIMIT 100
UNION ALL
SELECT 'research' AS chart, toString(toDate(toTimeZone(timestamp, 'UTC'))) AS bucket, count(DISTINCT properties.jobId) AS total
FROM events
WHERE event = 'company_researched' AND distinct_id = {userId}
  AND timestamp >= toStartOfDay(now(), 'UTC') - INTERVAL ${RESEARCH_DAYS - 1} DAY
GROUP BY bucket
LIMIT 100
`;

const chartRowSchema = z.tuple([
  z.enum(["jobsFound", "matchScores", "research"]),
  z.string(),
  z.number(),
]);

/** The last `days` days, oldest first, with a zero for each day that has no events */
function byDay(
  totals: Map<string, number>,
  days: number,
  now: number,
  format: Intl.DateTimeFormatOptions,
): ChartPoint[] {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now - (days - 1 - index) * DAY_MS);
    return {
      label: date.toLocaleDateString("en-US", { ...format, timeZone: "UTC" }),
      value: totals.get(date.toISOString().slice(0, 10)) ?? 0,
    };
  });
}

/** The three dashboard charts, from the user's PostHog events. null when they could not be read */
export async function readCharts(
  userId: string,
): Promise<DashboardCharts | null> {
  const rows = await queryPostHog(
    "jobpilot_dashboard_charts",
    CHARTS_QUERY,
    { userId },
    chartRowSchema,
  );
  if (rows === null) return null;

  const totals = (name: z.infer<typeof chartRowSchema>[0]) =>
    new Map(
      rows.flatMap(([chart, bucket, total]) =>
        chart === name ? [[bucket, total] as const] : [],
      ),
    );
  const scores = totals("matchScores");
  const now = Date.now();

  return {
    jobsFound: byDay(totals("jobsFound"), JOBS_FOUND_DAYS, now, {
      month: "short",
      day: "numeric",
    }),
    matchScores: SCORE_BANDS.map((band) => ({
      label: `${band * 10}-${band * 10 + 10}%`,
      value: scores.get(String(band)) ?? 0,
    })),
    research: byDay(totals("research"), RESEARCH_DAYS, now, {
      weekday: "short",
    }),
  };
}
