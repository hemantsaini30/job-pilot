import { FormSection } from "@/components/profile/FormSection";
import { SelectField } from "@/components/profile/SelectField";
import { TextField } from "@/components/profile/TextField";
import type { ProfileFormValues } from "@/types";

const WORK_AUTHORIZATION_OPTIONS = [
  { value: "citizen", label: "Citizen" },
  { value: "permanent_resident", label: "Permanent Resident" },
  { value: "visa_required", label: "Visa Required" },
];

type Props = {
  profile: ProfileFormValues;
};

export function PersonalInfoFields({ profile }: Props) {
  return (
    <FormSection title="Personal Info">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Full Name"
          name="fullName"
          autoComplete="name"
          tone="filled"
          defaultValue={profile.fullName}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          tone="filled"
          readOnly
          defaultValue={profile.email}
        />
        <TextField
          label="Phone Number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+1 (555) 000-0000"
          defaultValue={profile.phone}
        />
        <TextField
          label="Location"
          name="location"
          placeholder="City, Country"
          defaultValue={profile.location}
        />
        <TextField
          label="LinkedIn URL"
          name="linkedinUrl"
          type="url"
          tone="filled"
          placeholder="https://linkedin.com/in/your-name"
          defaultValue={profile.linkedinUrl}
        />
        <TextField
          label="Portfolio / GitHub"
          name="portfolioUrl"
          type="url"
          tone="filled"
          placeholder="https://github.com/your-name"
          defaultValue={profile.portfolioUrl}
        />
      </div>
      <SelectField
        label="Work Authorization"
        name="workAuthorization"
        defaultValue={profile.workAuthorization}
        options={WORK_AUTHORIZATION_OPTIONS}
        className="mt-5 sm:w-1/2"
      />
    </FormSection>
  );
}
