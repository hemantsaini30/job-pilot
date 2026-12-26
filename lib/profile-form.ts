// Shared by the browser and the server, so nothing here may pull in a heavy library
import { MAX_WORK_ROLES } from "@/lib/utils";
import type { ProfileFormValues, ResumeExtraction, WorkRole } from "@/types";

export const WORK_AUTHORIZATIONS = ["citizen", "permanent_resident", "visa_required"] as const;
export const EXPERIENCE_LEVELS = ["junior", "mid", "senior", "lead"] as const;
export const REMOTE_PREFERENCES = ["remote", "onsite", "hybrid", "any"] as const;
export const DEGREES = ["high_school", "associate", "bachelor", "master", "doctorate", "other"] as const;

export const DEGREE_OPTIONS = [
  { value: "high_school", label: "High School" },
  { value: "associate", label: "Associate's" },
  { value: "bachelor", label: "Bachelor's" },
  { value: "master", label: "Master's" },
  { value: "doctorate", label: "Doctorate" },
  { value: "other", label: "Other" },
];

/** What the form holds as submitted: the dropdown values are not checked yet */
export type ProfileFormInput = Omit<
  ProfileFormValues,
  "workAuthorization" | "experienceLevel" | "remotePreference"
> & {
  workAuthorization: string;
  experienceLevel: string;
  remotePreference: string;
};

export function readProfileForm(formData: FormData): ProfileFormInput {
  const text = (name: string): string => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const tags = (name: string): string[] =>
    formData
      .getAll(name)
      .filter((value) => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean);

  return {
    fullName: text("fullName"),
    email: text("email"),
    phone: text("phone"),
    location: text("location"),
    linkedinUrl: text("linkedinUrl"),
    portfolioUrl: text("portfolioUrl"),
    workAuthorization: text("workAuthorization"),
    currentTitle: text("currentTitle"),
    experienceLevel: text("experienceLevel"),
    yearsExperience: text("yearsExperience"),
    skills: tags("skills"),
    industries: tags("industries"),
    workExperience: Array.from({ length: MAX_WORK_ROLES }, (_, index) => {
      const role = `workExperience.${index}`;
      const isCurrent = formData.get(`${role}.isCurrent`) === "on";
      return {
        companyName: text(`${role}.companyName`),
        jobTitle: text(`${role}.jobTitle`),
        startDate: text(`${role}.startDate`),
        endDate: isCurrent ? "" : text(`${role}.endDate`),
        isCurrent,
        responsibilities: text(`${role}.responsibilities`),
      };
    }),
    education: {
      degree: text("education.degree"),
      field: text("education.field"),
      institution: text("education.institution"),
      year: text("education.year"),
    },
    jobTitlesSeeking: text("jobTitlesSeeking"),
    remotePreference: text("remotePreference"),
    salaryExpectation: text("salaryExpectation"),
    preferredLocations: text("preferredLocations"),
  };
}

export function isFilledRole(role: WorkRole): boolean {
  return Object.values(role).some(Boolean);
}

function toChoice<T extends string>(choices: readonly T[], value: string): T | "" {
  return choices.find((choice) => choice === value) ?? "";
}

function addTags(current: string[], added: string[]): string[] {
  const seen = new Set(current.map((tag) => tag.toLowerCase()));
  const fresh = added.filter((tag) => {
    const key = tag.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...current, ...fresh];
}

/**
 * The resume wins wherever it has something to say. Tags are added to, work experience and
 * education are replaced whole, and everything the resume leaves empty stays as it was
 */
export function mergeResume(
  current: ProfileFormInput,
  resume: ResumeExtraction,
): ProfileFormValues {
  const hasEducation = Object.values(resume.education).some(Boolean);

  return {
    fullName: resume.fullName || current.fullName,
    email: current.email,
    phone: resume.phone || current.phone,
    location: resume.location || current.location,
    linkedinUrl: resume.linkedinUrl || current.linkedinUrl,
    portfolioUrl: resume.portfolioUrl || current.portfolioUrl,
    workAuthorization:
      resume.workAuthorization ||
      toChoice(WORK_AUTHORIZATIONS, current.workAuthorization),
    currentTitle: resume.currentTitle || current.currentTitle,
    experienceLevel:
      resume.experienceLevel ||
      toChoice(EXPERIENCE_LEVELS, current.experienceLevel),
    yearsExperience: resume.yearsExperience || current.yearsExperience,
    skills: addTags(current.skills, resume.skills),
    industries: addTags(current.industries, resume.industries),
    workExperience:
      resume.workExperience.length > 0
        ? resume.workExperience
        : current.workExperience.filter(isFilledRole),
    education: hasEducation ? resume.education : current.education,
    jobTitlesSeeking: resume.jobTitlesSeeking || current.jobTitlesSeeking,
    remotePreference:
      resume.remotePreference ||
      toChoice(REMOTE_PREFERENCES, current.remotePreference),
    salaryExpectation: resume.salaryExpectation || current.salaryExpectation,
    preferredLocations: resume.preferredLocations || current.preferredLocations,
  };
}
