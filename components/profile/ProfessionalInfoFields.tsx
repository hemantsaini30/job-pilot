import { FormSection } from "@/components/profile/FormSection";
import { SelectField } from "@/components/profile/SelectField";
import { TagInput } from "@/components/profile/TagInput";
import { TextField } from "@/components/profile/TextField";
import type { ProfileFormValues } from "@/types";

const EXPERIENCE_LEVEL_OPTIONS = [
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead" },
];

type Props = {
  profile: ProfileFormValues;
};

export function ProfessionalInfoFields({ profile }: Props) {
  return (
    <FormSection title="Professional Info">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Current/Recent Job Title"
          name="currentTitle"
          tone="filled"
          defaultValue={profile.currentTitle}
          className="sm:col-span-2"
        />
        <SelectField
          label="Experience Level"
          name="experienceLevel"
          defaultValue={profile.experienceLevel}
          options={EXPERIENCE_LEVEL_OPTIONS}
        />
        <TextField
          label="Years of Experience"
          name="yearsExperience"
          type="number"
          min={0}
          max={70}
          tone="filled"
          defaultValue={profile.yearsExperience}
        />
      </div>
      <div className="mt-5 flex flex-col gap-5">
        <TagInput
          label="Skills"
          name="skills"
          placeholder="Add a skill"
          initialTags={profile.skills}
        />
        <TagInput
          label="Industries Worked In (Optional)"
          name="industries"
          placeholder="E.g. FinTech, Healthcare"
          initialTags={profile.industries}
        />
      </div>
    </FormSection>
  );
}
