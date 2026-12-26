import { NextResponse } from "next/server";

import { extractResume } from "@/agent/resume-extractor";
import { RESUME_BUCKET, resumePath } from "@/lib/resume";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { ResumeExtraction } from "@/types";

type Body = { success: boolean; data?: ResumeExtraction; error?: string };

function failure(error: string, status: number): NextResponse<Body> {
  return NextResponse.json({ success: false, error }, { status });
}

// Takes no body: the only file it will read is the signed-in user's own resume
export async function POST(): Promise<NextResponse<Body>> {
  try {
    const supabase = await createSupabaseServer();
    const { data: auth } = await supabase.auth.getClaims();
    if (!auth?.claims) {
      return failure("Your session has ended. Please sign in again.", 401);
    }
    const userId = auth.claims.sub;

    // The nonce avoids a cached copy of a resume that has since been replaced
    const file = await supabase.storage
      .from(RESUME_BUCKET)
      .download(resumePath(userId), { cacheNonce: String(Date.now()) });
    if (file.error) {
      console.error("[api/resume/extract]", file.error);
      return failure(
        "Could not open your resume. Please upload it again.",
        404,
      );
    }

    const result = await extractResume(
      new Uint8Array(await file.data.arrayBuffer()),
      userId,
    );
    if (!result.success) return failure(result.error, 422);

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("[api/resume/extract]", error);
    return failure("Could not read your resume. Please try again.", 500);
  }
}
