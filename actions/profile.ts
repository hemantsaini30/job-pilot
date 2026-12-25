"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";

import { createPostHogServer } from "@/lib/posthog-server";
import { getCompletion, parseProfileForm } from "@/lib/profile";
import { RESUME_BUCKET, resumePath } from "@/lib/resume";
import { createSupabaseServer } from "@/lib/supabase-server";

type Result = { success: boolean; error?: string };

const SIGNED_OUT = "Your session has ended. Please sign in again.";

export async function saveProfile(formData: FormData): Promise<Result> {
  try {
    const supabase = await createSupabaseServer();
    const { data: auth } = await supabase.auth.getClaims();
    if (!auth?.claims) return { success: false, error: SIGNED_OUT };
    const { sub: userId, email } = auth.claims;

    const parsed = parseProfileForm(formData);
    if (!parsed.success) return parsed;

    const { data: existing, error: readError } = await supabase
      .from("profiles")
      .select("is_complete")
      .eq("id", userId)
      .maybeSingle();
    if (readError) throw readError;

    const isComplete = getCompletion(parsed.fields).missingFields.length === 0;
    // Upsert, so a user whose sign-up trigger never ran still gets a row
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, email, ...parsed.fields, is_complete: isComplete });
    if (error) throw error;

    revalidatePath("/profile");
    if (isComplete && !existing?.is_complete) captureProfileCompleted(userId);

    return { success: true };
  } catch (error) {
    console.error("[actions/profile]", error);
    return {
      success: false,
      error: "Could not save your profile. Please try again.",
    };
  }
}

/** Records the resume the browser has just uploaded. The path comes from the session only */
export async function saveResumePath(): Promise<Result> {
  try {
    const supabase = await createSupabaseServer();
    const { data: auth } = await supabase.auth.getClaims();
    if (!auth?.claims) return { success: false, error: SIGNED_OUT };
    const { sub: userId, email } = auth.claims;

    const path = resumePath(userId);
    const { data: exists } = await supabase.storage
      .from(RESUME_BUCKET)
      .exists(path);
    if (!exists) throw new Error("No uploaded resume to record");

    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, email, resume_pdf_path: path });
    if (error) throw error;

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("[actions/profile]", error);
    return {
      success: false,
      error: "Could not save your resume. Please try again.",
    };
  }
}

function captureProfileCompleted(userId: string): void {
  const posthog = createPostHogServer();
  if (!posthog) return;

  posthog.capture({
    distinctId: userId,
    event: "profile_completed",
    properties: { userId },
  });
  after(() => posthog.shutdown(3000).catch(() => {}));
}
