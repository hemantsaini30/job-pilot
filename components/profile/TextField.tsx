import type { InputHTMLAttributes } from "react";

import {
  CONTROL_CLASS,
  LABEL_CLASS,
  TONE_CLASS,
} from "@/components/profile/field-styles";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  tone?: keyof typeof TONE_CLASS;
  /** The shorter height used inside a work experience role */
  compact?: boolean;
}

export function TextField({
  label,
  tone = "raised",
  compact = false,
  className = "",
  ...inputProps
}: Props) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className={LABEL_CLASS}>{label}</span>
      <input
        type="text"
        {...inputProps}
        className={`${CONTROL_CLASS} ${TONE_CLASS[tone]} ${compact ? "h-[38px] px-3 sm:px-4" : "h-[42px] px-4"} read-only:text-text-secondary`}
      />
    </label>
  );
}
