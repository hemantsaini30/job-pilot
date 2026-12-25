import { FormSection } from "@/components/profile/FormSection";
import { SelectField } from "@/components/profile/SelectField";
import { TextField } from "@/components/profile/TextField";
import type { ProfileFormValues } from "@/types";

const REMOTE_PREFERENCE_OPTIONS = [
  { value: "any", label: "Any" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
];

type Props = {
  profile: ProfileFormValues;
};

export function JobPreferencesFields({ profile }: Props) {
  return (
    <FormSection title="Job Preferences">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Job Titles Seeking"
          name="jobTitlesSeeking"
          tone="filled"
          placeholder="E.g. Frontend Engineer, React Developer"
          defaultValue={profile.jobTitlesSeeking}
          className="sm:col-span-2"
        />
        <SelectField
          label="Remote Preference"
          name="remotePreference"
          defaultValue={profile.remotePreference}
          options={REMOTE_PREFERENCE_OPTIONS}
        />
        <TextField
          label="Salary Expectation (Optional)"
          name="salaryExpectation"
          placeholder="E.g. $120k+"
          defaultValue={profile.salaryExpectation}
        />
        <TextField
          label="Preferred Locations (Optional)"
          name="preferredLocations"
          placeholder="E.g. New York, London"
          defaultValue={profile.preferredLocations}
          className="sm:col-span-2"
        />
      </div>
    </FormSection>
  );
}
