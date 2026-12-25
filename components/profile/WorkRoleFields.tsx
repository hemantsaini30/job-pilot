"use client";

import { useState } from "react";

import {
  CONTROL_CLASS,
  LABEL_CLASS,
  TONE_CLASS,
} from "@/components/profile/field-styles";
import { TextField } from "@/components/profile/TextField";
import type { WorkRole } from "@/types";

type Props = {
  role: WorkRole;
  /** Position in the list, so each role submits under its own field names */
  index: number;
  onRemove?: () => void;
};

export function WorkRoleFields({ role, index, onRemove }: Props) {
  const [isCurrent, setIsCurrent] = useState(role.isCurrent);
  const field = (key: keyof WorkRole): string => `workExperience.${index}.${key}`;

  return (
    <fieldset className="min-w-0 rounded-lg border border-border bg-surface-secondary p-4 sm:p-5">
      <legend className="sr-only">Role {index + 1}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          compact
          label="Company Name"
          name={field("companyName")}
          defaultValue={role.companyName}
        />
        <TextField
          compact
          label="Job Title"
          name={field("jobTitle")}
          defaultValue={role.jobTitle}
        />
        <TextField
          compact
          label="Start Date"
          name={field("startDate")}
          type="month"
          defaultValue={role.startDate}
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <label htmlFor={field("endDate")} className={LABEL_CLASS}>
              End Date
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs leading-4 font-semibold text-text-label">
              <input
                type="checkbox"
                name={field("isCurrent")}
                checked={isCurrent}
                onChange={(event) => setIsCurrent(event.target.checked)}
                className="size-3.5 cursor-pointer"
              />
              Currently working here
            </label>
          </div>
          <input
            id={field("endDate")}
            type="month"
            name={field("endDate")}
            defaultValue={role.endDate}
            disabled={isCurrent}
            className={`${CONTROL_CLASS} h-[38px] px-3 sm:px-4 ${isCurrent ? "bg-surface-neutral/50 text-text-muted" : TONE_CLASS.raised}`}
          />
        </div>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={LABEL_CLASS}>Key Responsibilities</span>
          <textarea
            name={field("responsibilities")}
            rows={3}
            defaultValue={role.responsibilities}
            className={`${CONTROL_CLASS} ${TONE_CLASS.raised} block min-h-[78px] resize-y px-4 py-2`}
          />
        </label>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-3 cursor-pointer text-sm font-medium text-text-secondary hover:text-error"
        >
          Remove role
        </button>
      )}
    </fieldset>
  );
}
