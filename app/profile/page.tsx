import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AppNavbar } from "@/components/layout/AppNavbar";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ConnectedAccounts } from "@/components/profile/ConnectedAccounts";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ResumeUpload } from "@/components/profile/ResumeUpload";
import { EMPTY_PROFILE, getCompletion, toFormValues } from "@/lib/profile";
import { RESUME_BUCKET } from "@/lib/resume";
import { createSupabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = {
  title: "Profile | JobPilot",
};

const RESUME_LINK_SECONDS = 3600;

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

  let resumeUrl: string | null = null;
  if (row?.resume_pdf_path) {
    const signed = await supabase.storage
      .from(RESUME_BUCKET)
      .createSignedUrl(row.resume_pdf_path, RESUME_LINK_SECONDS);
    if (signed.error) console.error("[app/profile]", signed.error);
    resumeUrl = signed.data?.signedUrl ?? null;
  }

  return (
    <>
      {completion.missingFields.length > 0 ? (
        <CompletionIndicator {...completion} />
      ) : (
        <h1 className="sr-only">Profile</h1>
      )}
      <ConnectedAccounts />
      <ResumeUpload
        userId={userId}
        hasResume={Boolean(row?.resume_pdf_path)}
        resumeUrl={resumeUrl}
      />
      <ProfileForm profile={toFormValues(profile, email)} />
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
