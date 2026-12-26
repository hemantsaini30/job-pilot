import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AppNavbar } from "@/components/layout/AppNavbar";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ConnectedAccounts } from "@/components/profile/ConnectedAccounts";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { EMPTY_PROFILE, getCompletion, toFormValues } from "@/lib/profile";
import {
  createResumeLink,
  findGeneratedResumeLink,
} from "@/lib/resume-link";
import { createSupabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = {
  title: "Profile | JobPilot",
};

async function ProfileContent() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  const { sub: userId, email = "" } = data.claims;
  const { data: row, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  // No form here: saving an empty one would overwrite the stored profile
  if (error) {
    console.error("[app/profile]", error);
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <h1 className="text-base font-semibold text-text-primary">
          Could not load your profile
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Please refresh the page to try again.
        </p>
      </section>
    );
  }

  const profile = row ?? EMPTY_PROFILE;
  const completion = getCompletion(profile);

  const resumeUrl = row?.resume_pdf_path
    ? await createResumeLink(supabase, row.resume_pdf_path)
    : null;

  const generatedUrl = await findGeneratedResumeLink(supabase, userId);

  return (
    <>
      {completion.missingFields.length > 0 ? (
        <CompletionIndicator {...completion} />
      ) : (
        <h1 className="sr-only">Profile</h1>
      )}
      <ConnectedAccounts />
      <ProfileEditor
        userId={userId}
        hasResume={Boolean(row?.resume_pdf_path)}
        resumeUrl={resumeUrl}
        generatedUrl={generatedUrl}
        profile={toFormValues(profile, email)}
      />
    </>
  );
}

export default function ProfilePage() {
  return (
    <>
      <AppNavbar />
      <main className="flex-1 px-4 py-8 md:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[936px] flex-col gap-8">
          <Suspense
            fallback={<p className="text-sm text-text-muted">Loading...</p>}
          >
            <ProfileContent />
          </Suspense>
        </div>
      </main>
    </>
  );
}
