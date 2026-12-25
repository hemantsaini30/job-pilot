"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";

import { FormSection } from "@/components/profile/FormSection";
import { WorkRoleFields } from "@/components/profile/WorkRoleFields";
import { MAX_WORK_ROLES } from "@/lib/utils";
import type { WorkRole } from "@/types";

const EMPTY_ROLE: WorkRole = {
  companyName: "",
  jobTitle: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  responsibilities: "",
};

type Props = {
  initialRoles: WorkRole[];
};

export function WorkExperienceFields({ initialRoles }: Props) {
  // Each role keeps a fixed key, so removing one does not hand its typed text to the next
  const [roles, setRoles] = useState(() =>
    (initialRoles.length > 0 ? initialRoles : [EMPTY_ROLE]).map(
      (role, key) => ({ key, role }),
    ),
  );
  const nextKey = useRef(Math.max(initialRoles.length, 1));

  function addRole(): void {
    setRoles([...roles, { key: nextKey.current++, role: EMPTY_ROLE }]);
  }

  return (
    <FormSection
      title="Work Experience"
      action={
        roles.length < MAX_WORK_ROLES && (
          <button
            type="button"
            onClick={addRole}
            className="flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
          >
            <Plus aria-hidden className="size-4" />
            Add role
          </button>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {roles.map(({ key, role }, index) => (
          <WorkRoleFields
            key={key}
            role={role}
            index={index}
            onRemove={
              roles.length > 1
                ? () => setRoles(roles.filter((item) => item.key !== key))
                : undefined
            }
          />
        ))}
      </div>
    </FormSection>
  );
}
