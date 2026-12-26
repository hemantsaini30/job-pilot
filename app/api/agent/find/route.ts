import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { z } from "zod";

import { discoverJobs } from "@/agent/adzuna";
import { getCountryName } from "@/lib/adzuna";
import { createPostHogServer } from "@/lib/posthog-server";
import { EMPTY_PROFILE, getMatchGap, toFormValues } from "@/lib/profile";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { JobSearchSummary } from "@/types";

type Body = { success: boolean; data?: JobSearchSummary; error?: string };

const FAILED = "Could not search for jobs right now. Please try again.";

const bodySchema = z.object({
  jobTitle: z.string().trim().min(1).max(100),
  location: z.string().trim().max(100),
});

function failure(error: string, status: number): NextResponse<Body> {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: Request): Promise<NextResponse<Body>> {
  try {
    const supabase = await createSupabaseServer();
    const { data: auth } = await supabase.auth.getClaims();
    if (!auth?.claims) {
      return failure("Your session has ended. Please sign in again.", 401);
    }
    const { sub: userId, email = "" } = auth.claims;

    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return failure("Enter a job title of up to 100 characters.", 400);
    }
    const { jobTitle, location } = body.data;

    const { data: row, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;

    const profile = toFormValues(row ?? EMPTY_PROFILE, email);
    const gap = getMatchGap(profile);
    if (gap) return failure(gap, 422);

    const posthog = createPostHogServer();
    if (posthog) {
      after(() => posthog.shutdown(3000).catch(() => {}));
      posthog.capture({
        distinctId: userId,
        event: "job_search_started",
        properties: { userId, jobTitle, location },
      });
    }

    const result = await discoverJobs({
      jobTitle,
      location,
      profile,
      userId,
    });
    if (!result.success) return failure(result.error, 502);
    const { found, savedScores, strong, country } = result.data;

    for (const matchScore of savedScores) {
      posthog?.capture({
        distinctId: userId,
        event: "job_found",
        properties: { userId, source: "search", matchScore },
      });
    }

    revalidatePath("/find-jobs");
    return NextResponse.json({
      success: true,
      data: {
        found,
        saved: savedScores.length,
        strong,
        country: getCountryName(country),
      },
    });
  } catch (error) {
    console.error("[api/agent/find]", error);
    return failure(FAILED, 500);
  }
}
