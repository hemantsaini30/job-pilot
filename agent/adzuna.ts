import { logFailure } from "@/agent/log-failure";
import { scoreJobs } from "@/agent/matcher";
import { readLocation, searchJobs, type AdzunaCountry } from "@/lib/adzuna";
import { createSupabaseServer } from "@/lib/supabase-server";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type { ProfileFormValues } from "@/types";

const FAILED = "Could not search for jobs right now. Please try again.";

const FAILURE = {
  source: "agent/adzuna",
  summary: "Job search failed",
};

type Search = {
  jobTitle: string;
  location: string;
  profile: ProfileFormValues;
  userId: string;
};

type Discovery = {
  /** Listings Adzuna returned, including ones saved by an earlier search */
  found: number;
  /** The score of each listing saved by this search */
  savedScores: number[];
  strong: number;
  country: AdzunaCountry;
};

type DiscoveryResult =
  | { success: true; data: Discovery }
  | { success: false; error: string };

async function finishRun(
  userId: string,
  runId: string,
  status: "completed" | "failed",
  jobsFound: number,
): Promise<void> {
  const supabase = await createSupabaseServer();
  const { error } = await supabase
    .from("agent_runs")
    .update({
      status,
      jobs_found: jobsFound,
      completed_at: new Date().toISOString(),
    })
    .eq("id", runId)
    .eq("user_id", userId);
  // The jobs are already saved or not, so this never changes what the user is told
  if (error) console.error("[agent/adzuna]", error);
}

/** Searches Adzuna, scores the listings the user does not have yet, and saves them */
export async function discoverJobs({
  jobTitle,
  location,
  profile,
  userId,
}: Search): Promise<DiscoveryResult> {
  let runId: string | undefined;

  try {
    const supabase = await createSupabaseServer();
    const { data: run, error: runError } = await supabase
      .from("agent_runs")
      .insert({
        user_id: userId,
        job_title_searched: jobTitle,
        location_searched: location || null,
      })
      .select("id")
      .single();
    if (runError) throw runError;
    runId = run.id;

    const { country, where, isRemote } = readLocation(location);
    // Adzuna reads "where" as a place name, so remote goes in with the keywords
    const what = isRemote ? `${jobTitle} remote` : jobTitle;
    const listings = await searchJobs(what, where, country);

    const savedScores: number[] = [];
    if (listings.length > 0) {
      const { data: known, error: knownError } = await supabase
        .from("jobs")
        .select("external_id")
        .eq("user_id", userId)
        .in(
          "external_id",
          listings.map((listing) => listing.externalId),
        );
      if (knownError) throw knownError;

      const knownIds = new Set(known.map((job) => job.external_id));
      const fresh = listings.filter(
        (listing) => !knownIds.has(listing.externalId),
      );

      if (fresh.length > 0) {
        const matches = await scoreJobs(profile, fresh, userId, run.id);
        if (!matches.success) {
          await finishRun(userId, run.id, "failed", listings.length);
          return matches;
        }

        const foundAt = new Date().toISOString();
        // Another search running at the same time may have saved one, so duplicates are skipped
        const { data: saved, error: saveError } = await supabase
          .from("jobs")
          .upsert(
            fresh.map((listing, index) => ({
              user_id: userId,
              run_id: run.id,
              source: "search",
              external_id: listing.externalId,
              source_url: listing.url,
              external_apply_url: listing.url,
              title: listing.title,
              company: listing.company,
              location: listing.location,
              salary: listing.salary,
              job_type: listing.jobType,
              about_role: listing.description,
              match_score: matches.data[index].matchScore,
              match_reason: matches.data[index].matchReason,
              matched_skills: matches.data[index].matchedSkills,
              missing_skills: matches.data[index].missingSkills,
              found_at: foundAt,
            })),
            { onConflict: "user_id,external_id", ignoreDuplicates: true },
          )
          .select("match_score");
        if (saveError) throw saveError;

        savedScores.push(...saved.map((job) => job.match_score ?? 0));
      }
    }

    await finishRun(userId, run.id, "completed", listings.length);

    return {
      success: true,
      data: {
        found: listings.length,
        savedScores,
        strong: savedScores.filter((score) => score >= MATCH_THRESHOLD).length,
        country,
      },
    };
  } catch (error) {
    await logFailure(FAILURE, userId, error, runId);
    if (runId) await finishRun(userId, runId, "failed", 0);
    return { success: false, error: FAILED };
  }
}
