import { NextResponse } from "next/server";

import { writeResume } from "@/agent/resume-generator";
import { renderResumePdf } from "@/components/resume/ResumeDocument";
import { EMPTY_PROFILE, getResumeGap, toFormValues } from "@/lib/profile";
import { generatedResumePath, RESUME_BUCKET } from "@/lib/resume";
import { createResumeLink } from "@/lib/resume-link";
import { createSupabaseServer } from "@/lib/supabase-server";

type Body = { success: boolean; data?: { url: string }; error?: string };

const FAILED = "Could not generate your resume. Please try again.";

function failure(error: string, status: number): NextResponse<Body> {
  return NextResponse.json({ success: false, error }, { status });
}

// Takes no body: the resume is made from the signed-in user's saved profile only
export async function POST(): Promise<NextResponse<Body>> {
  try {
    const supabase = await createSupabaseServer();
    const { data: auth } = await supabase.auth.getClaims();
    if (!auth?.claims) {
      return failure("Your session has ended. Please sign in again.", 401);
    }
    const { sub: userId, email = "" } = auth.claims;

    const { data: row, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;

    const profile = toFormValues(row ?? EMPTY_PROFILE, email);
    const gap = getResumeGap(profile);
    if (gap) return failure(gap, 422);

    const wording = await writeResume(profile, userId);
    if (!wording.success) return failure(wording.error, 502);

    const rendered = await renderResumePdf({ profile, wording: wording.data });
    if (!rendered.success) return failure(rendered.error, 422);

    const path = generatedResumePath(userId);
    const bucket = supabase.storage.from(RESUME_BUCKET);
    const upload = await bucket.upload(path, rendered.pdf, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });
    if (upload.error) throw upload.error;

    const url = await createResumeLink(supabase, path);
    if (!url) return failure(FAILED, 500);

    return NextResponse.json({ success: true, data: { url } });
  } catch (error) {
    console.error("[api/resume/generate]", error);
    return failure(FAILED, 500);
  }
}
