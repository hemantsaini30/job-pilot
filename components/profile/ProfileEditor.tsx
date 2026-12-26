"use client";

import { useRef, useState } from "react";

import { ProfileForm } from "@/components/profile/ProfileForm";
import { ResumeUpload } from "@/components/profile/ResumeUpload";
import { mergeResume, readProfileForm } from "@/lib/profile-form";
import type { ProfileFormValues, ResumeExtraction } from "@/types";

type Props = {
  userId: string;
  hasResume: boolean;
  resumeUrl: string | null;
  generatedUrl: string | null;
  profile: ProfileFormValues;
};

/** Connects the resume card to the form, so extracted details can fill it */
export function ProfileEditor({
  userId,
  hasResume,
  resumeUrl,
  generatedUrl,
  profile,
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [filled, setFilled] = useState<{
    version: number;
    values: ProfileFormValues;
  } | null>(null);

  function fillForm(resume: ResumeExtraction): void {
    if (!formRef.current) return;
    // Read what is on screen, so typing that is not saved yet survives
    const current = readProfileForm(new FormData(formRef.current));
    const values = mergeResume(current, resume);
    setFilled((previous) => ({
      version: (previous?.version ?? 0) + 1,
      values,
    }));
  }

  return (
    <>
      <ResumeUpload
        userId={userId}
        hasResume={hasResume}
        resumeUrl={resumeUrl}
        generatedUrl={generatedUrl}
        onExtracted={fillForm}
      />
      {/* The fields are uncontrolled, so a new key is what makes them take new values */}
      <ProfileForm
        key={filled?.version ?? 0}
        ref={formRef}
        profile={filled?.values ?? profile}
      />
    </>
  );
}
