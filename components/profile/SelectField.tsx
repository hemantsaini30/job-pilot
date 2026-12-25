import { ChevronDown } from "lucide-react";

import {
  CONTROL_CLASS,
  LABEL_CLASS,
  TONE_CLASS,
} from "@/components/profile/field-styles";

type Props = {
  label: string;
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
  className?: string;
};

export function SelectField({
  label,
  name,
  defaultValue,
  options,
  className = "",
}: Props) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className={LABEL_CLASS}>{label}</span>
      <span className="relative flex">
        <select
          name={name}
          defaultValue={defaultValue}
          className={`${CONTROL_CLASS} ${TONE_CLASS.raised} h-[42px] cursor-pointer appearance-none pr-10 pl-4`}
        >
          {/* Without this the first option would be saved for someone who never chose */}
          <option value="">Select...</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-text-secondary"
        />
      </span>
    </label>
  );
}
