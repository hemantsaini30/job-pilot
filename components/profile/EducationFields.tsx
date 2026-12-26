import { FormSection } from "@/components/profile/FormSection";
import { SelectField } from "@/components/profile/SelectField";
import { TextField } from "@/components/profile/TextField";
import { DEGREE_OPTIONS } from "@/lib/profile-form";
import type { Education } from "@/types";

type Props = {
  education: Education;
};

export function EducationFields({ education }: Props) {
  return (
    <FormSection title="Education">
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Highest Degree"
          name="education.degree"
          defaultValue={education.degree}
          options={DEGREE_OPTIONS}
        />
        <TextField
          label="Field of Study"
          name="education.field"
          placeholder="E.g. Computer Science"
          defaultValue={education.field}
        />
        <TextField
          label="Institution Name"
          name="education.institution"
          placeholder="E.g. State University"
          defaultValue={education.institution}
        />
        <TextField
          label="Graduation Year"
          name="education.year"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          placeholder="YYYY"
          defaultValue={education.year}
        />
      </div>
    </FormSection>
  );
}
