import type { SupabaseClient } from "@supabase/supabase-js";

import {
  GENERATED_RESUME_FILE,
  generatedResumePath,
  RESUME_BUCKET,
  RESUME_LINK_SECONDS,
} from "@/lib/resume";
import type { Database } from "@/types/database";

/** A temporary link to one of the user's resumes, or null when none could be made */
export async function createResumeLink(
  supabase: SupabaseClient<Database>,
  path: string,
): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    // The nonce avoids a cached copy of a file that has since been replaced
    .createSignedUrl(path, RESUME_LINK_SECONDS, {
      cacheNonce: String(Date.now()),
    });
  if (error) console.error("[lib/resume-link]", error);
  return data?.signedUrl ?? null;
}

/** A link to the generated resume, or null when the user has not made one */
export async function findGeneratedResumeLink(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<string | null> {
  // Listing, because a missing file is then an empty result and not an error
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    .list(userId, { search: GENERATED_RESUME_FILE });
  if (error) console.error("[lib/resume-link]", error);

  return data?.some((file) => file.name === GENERATED_RESUME_FILE)
    ? createResumeLink(supabase, generatedResumePath(userId))
    : null;
}
