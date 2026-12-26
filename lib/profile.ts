import { z } from "zod";

import {
  EXPERIENCE_LEVELS,
  isFilledRole,
  readProfileForm,
  REMOTE_PREFERENCES,
  WORK_AUTHORIZATIONS,
} from "@/lib/profile-form";
import type { ProfileFormValues } from "@/types";
import type { Tables } from "@/types/database";

/** The profile columns the form owns */
export type ProfileFields = Pick<
  Tables<"profiles">,
  | "full_name"
  | "phone"
  | "location"
  | "linkedin_url"
  | "portfolio_url"
  | "work_authorization"
  | "current_title"
  | "experience_level"
  | "years_experience"
  | "skills"
  | "industries"
  | "work_experience"
  | "education"
  | "job_titles_seeking"
  | "remote_preference"
  | "salary_expectation"
  | "preferred_locations"
>;

export const EMPTY_PROFILE: ProfileFields = {
  full_name: null,
  phone: null,
  location: null,
  linkedin_url: null,
  portfolio_url: null,
  work_authorization: null,
  current_title: null,
  experience_level: null,
  years_experience: null,
  skills: [],
  industries: [],
  work_experience: [],
  education: null,
  job_titles_seeking: [],
  remote_preference: null,
  salary_expectation: null,
  preferred_locations: [],
};

// jsonb columns are untyped, so each value falls back to empty instead of breaking the page
const storedText = z.string().catch("");

const storedRolesSchema = z
  .array(
    z.object({
      companyName: storedText,
      jobTitle: storedText,
      startDate: storedText,
      endDate: storedText,
      isCurrent: z.boolean().catch(false),
      responsibilities: storedText,
    }),
  )
  .catch([]);

const storedEducationSchema = z
  .object({
    degree: storedText,
    field: storedText,
    institution: storedText,
    year: storedText,
  })
  .catch({ degree: "", field: "", institution: "", year: "" });

export function toFormValues(
  profile: ProfileFields,
  email: string,
): ProfileFormValues {
  return {
    fullName: profile.full_name ?? "",
    email,
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    linkedinUrl: profile.linkedin_url ?? "",
    portfolioUrl: profile.portfolio_url ?? "",
    workAuthorization: z
      .enum(WORK_AUTHORIZATIONS)
      .or(z.literal(""))
      .catch("")
      .parse(profile.work_authorization),
    currentTitle: profile.current_title ?? "",
    experienceLevel: z
      .enum(EXPERIENCE_LEVELS)
      .or(z.literal(""))
      .catch("")
      .parse(profile.experience_level),
    yearsExperience: profile.years_experience?.toString() ?? "",
    skills: profile.skills,
    industries: profile.industries,
    workExperience: storedRolesSchema.parse(profile.work_experience),
    education: storedEducationSchema.parse(profile.education),
    jobTitlesSeeking: profile.job_titles_seeking.join(", "),
    remotePreference: z
      .enum(REMOTE_PREFERENCES)
      .or(z.literal(""))
      .catch("")
      .parse(profile.remote_preference),
    salaryExpectation: profile.salary_expectation ?? "",
    preferredLocations: profile.preferred_locations.join(", "),
  };
}

/** The only definition of a complete profile: every entry here filled in */
export function getCompletion(profile: ProfileFields): {
  percentage: number;
  missingFields: string[];
} {
  const roles = storedRolesSchema.parse(profile.work_experience);
  const education = storedEducationSchema.parse(profile.education);

  const required: [label: string, isFilled: boolean][] = [
    ["Full Name", Boolean(profile.full_name)],
    ["Phone", Boolean(profile.phone)],
    ["Location", Boolean(profile.location)],
    ["Current Title", Boolean(profile.current_title)],
    ["Experience Level", Boolean(profile.experience_level)],
    ["Years of Experience", profile.years_experience !== null],
    ["Skills", profile.skills.length > 0],
    [
      "Work Experience",
      roles.some((role) => role.companyName && role.jobTitle),
    ],
    ["Education", Object.values(education).every(Boolean)],
    ["Job Titles", profile.job_titles_seeking.length > 0],
  ];

  const missingFields = required
    .filter(([, isFilled]) => !isFilled)
    .map(([label]) => label);

  return {
    percentage: Math.round(
      ((required.length - missingFields.length) / required.length) * 100,
    ),
    missingFields,
  };
}

/** What a saved profile still needs before a resume can be made from it, or null */
export function getResumeGap(profile: ProfileFormValues): string | null {
  const hasName = Boolean(profile.fullName.trim());
  const { degree, field, institution } = profile.education;
  const hasSubstance =
    profile.skills.length > 0 ||
    profile.workExperience.some(
      (role) => role.companyName && role.jobTitle,
    ) ||
    Boolean(degree || field || institution);

  const missing = [
    hasName ? "" : "your full name",
    hasSubstance ? "" : "a work role, a skill or your education",
  ].filter(Boolean);

  return missing.length === 0
    ? null
    : `Add ${missing.join(" and ")}, click Save Profile, then generate again.`;
}

/** What a saved profile still needs before jobs can be scored against it, or null */
export function getMatchGap(profile: ProfileFormValues): string | null {
  const canScore =
    profile.skills.length > 0 ||
    Boolean(profile.currentTitle.trim()) ||
    profile.workExperience.some((role) => role.jobTitle || role.companyName);

  return canScore
    ? null
    : "Add your skills, current title or a work role on your Profile page, click Save Profile, then search again.";
}

const choice = <T extends readonly [string, ...string[]]>(
  values: T,
  label: string,
) => z.enum(values, `Please choose a valid ${label}.`).or(z.literal(""));

const webAddress = (label: string) =>
  z
    .string()
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      `${label} must start with http:// or https://.`,
    );

const month = z
  .string()
  .regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, "Please enter dates as YYYY-MM.");

const formSchema = z.object({
  fullName: z.string(),
  phone: z.string(),
  location: z.string(),
  linkedinUrl: webAddress("LinkedIn URL"),
  portfolioUrl: webAddress("Portfolio / GitHub"),
  workAuthorization: choice(WORK_AUTHORIZATIONS, "work authorization"),
  currentTitle: z.string(),
  experienceLevel: choice(EXPERIENCE_LEVELS, "experience level"),
  yearsExperience: z
    .string()
    .refine(
      (value) => value === "" || (/^\d{1,2}$/.test(value) && Number(value) <= 70),
      "Years of experience must be a whole number from 0 to 70.",
    ),
  skills: z.array(z.string()),
  industries: z.array(z.string()),
  workExperience: z.array(
    z.object({
      companyName: z.string(),
      jobTitle: z.string(),
      startDate: month,
      endDate: month,
      isCurrent: z.boolean(),
      responsibilities: z.string(),
    }),
  ),
  education: z.object({
    degree: z.string(),
    field: z.string(),
    institution: z.string(),
    year: z
      .string()
      .regex(/^(\d{4})?$/, "Graduation year must be 4 digits."),
  }),
  jobTitlesSeeking: z.string(),
  remotePreference: choice(REMOTE_PREFERENCES, "remote preference"),
  salaryExpectation: z.string(),
  preferredLocations: z.string(),
});

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseProfileForm(
  formData: FormData,
): { success: true; fields: ProfileFields } | { success: false; error: string } {
  const parsed = formSchema.safeParse(readProfileForm(formData));

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const form = parsed.data;
  const roles = form.workExperience.filter(isFilledRole);
  const hasEducation = Object.values(form.education).some(Boolean);

  return {
    success: true,
    fields: {
      full_name: form.fullName || null,
      phone: form.phone || null,
      location: form.location || null,
      linkedin_url: form.linkedinUrl || null,
      portfolio_url: form.portfolioUrl || null,
      work_authorization: form.workAuthorization || null,
      current_title: form.currentTitle || null,
      experience_level: form.experienceLevel || null,
      years_experience:
        form.yearsExperience === "" ? null : Number(form.yearsExperience),
      skills: form.skills,
      industries: form.industries,
      work_experience: roles,
      education: hasEducation ? form.education : null,
      job_titles_seeking: splitList(form.jobTitlesSeeking),
      remote_preference: form.remotePreference || null,
      salary_expectation: form.salaryExpectation || null,
      preferred_locations: splitList(form.preferredLocations),
    },
  };
}
