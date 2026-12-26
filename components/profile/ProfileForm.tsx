"use client";

import { unstable_rethrow } from "next/navigation";
import {
  useState,
  useTransition,
  type FormEvent,
  type Ref,
} from "react";

import { saveProfile } from "@/actions/profile";
import { EducationFields } from "@/components/profile/EducationFields";
import { CARD_CLASS } from "@/components/profile/field-styles";
import { JobPreferencesFields } from "@/components/profile/JobPreferencesFields";
import { PersonalInfoFields } from "@/components/profile/PersonalInfoFields";
import { ProfessionalInfoFields } from "@/components/profile/ProfessionalInfoFields";
import { WorkExperienceFields } from "@/components/profile/WorkExperienceFields";
import type { ProfileFormValues } from "@/types";

type Props = {
  profile: ProfileFormValues;
  ref: Ref<HTMLFormElement>;
};

export function ProfileForm({ profile, ref }: Props) {
  const [isSaving, startSaving] = useTransition();
  const [result, setResult] = useState<{
    success: boolean;
    error?: string;
  } | null>(null);

  // Not a form action: React would reset the fields once the action finished
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setResult(null);

    startSaving(async () => {
      try {
        setResult(await saveProfile(formData));
      } catch (error) {
        unstable_rethrow(error);
        console.error("[ProfileForm]", error);
        setResult({
          success: false,
          error: "Could not save your profile. Please try again.",
        });
      }
    });
  }

  return (
    <form ref={ref} onSubmit={handleSubmit} className={CARD_CLASS}>
      <h2 className="text-xl font-bold text-text-primary">
        Profile Information
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        This context is used to accurately represent you in agent interactions.
      </p>
      <div className="mt-4 divide-y divide-border border-y border-border">
        <PersonalInfoFields profile={profile} />
        <ProfessionalInfoFields profile={profile} />
        <WorkExperienceFields initialRoles={profile.workExperience} />
        <EducationFields education={profile.education} />
        <JobPreferencesFields profile={profile} />
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className="mt-8 h-12 w-full cursor-pointer rounded-lg bg-accent text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90 disabled:cursor-default disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save Profile"}
      </button>
      {result?.success && (
        <p role="status" className="mt-2 text-sm text-success-foreground">
          Profile saved.
        </p>
      )}
      {result && !result.success && (
        <p role="alert" className="mt-2 text-sm text-error">
          {result.error}
        </p>
      )}
    </form>
  );
}
