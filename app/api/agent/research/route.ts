import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { z } from "zod";

import { researchCompany } from "@/agent/research";
import { parseDossier } from "@/lib/dossier";
import { createPostHogServer } from "@/lib/posthog-server";
import { EMPTY_PROFILE, toFormValues } from "@/lib/profile";
import { createSupabaseServer } from "@/lib/supabase-server";

type Body = {
  success: boolean;
  data?: { websiteRead: boolean };
  error?: string;
};

const FAILED = "Could not research this company right now. Please try again.";

const bodySchema = z.object({ jobId: z.guid() });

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
    if (!body.success) return failure(FAILED, 400);
    const { jobId } = body.data;

    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .select(
        "title, company, about_role, matched_skills, missing_skills, company_research",
      )
      .eq("id", jobId)
      .eq("user_id", userId)
      .maybeSingle();
    if (jobError) throw jobError;
    if (!job) return failure("This job is no longer in your list.", 404);

    // Only research that missed the website can be run again
    if (parseDossier(job.company_research)?.sources.length) {
      return failure("This company has already been researched.", 409);
    }

    const { data: row, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (profileError) throw profileError;

    const result = await researchCompany(
      {
        id: jobId,
        title: job.title,
        company: job.company,
        description: job.about_role ?? "",
        matchedSkills: job.matched_skills,
        missingSkills: job.missing_skills,
      },
      toFormValues(row ?? EMPTY_PROFILE, email),
      userId,
    );
    if (!result.success) return failure(result.error, 502);

    const { error: saveError } = await supabase
      .from("jobs")
      .update({
        company_research: result.data,
        company_researched_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("user_id", userId);
    if (saveError) throw saveError;

    const posthog = createPostHogServer();
    if (posthog) {
      posthog.capture({
        distinctId: userId,
        event: "company_researched",
        properties: { userId, jobId, company: job.company },
      });
      after(() => posthog.shutdown(3000).catch(() => {}));
    }

    revalidatePath(`/find-jobs/${jobId}`);
    return NextResponse.json({
      success: true,
      data: { websiteRead: result.data.sources.length > 0 },
    });
  } catch (error) {
    console.error("[api/agent/research]", error);
    return failure(FAILED, 500);
  }
}
