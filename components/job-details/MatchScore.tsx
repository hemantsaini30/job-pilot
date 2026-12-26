import { Check, Sparkles, X } from "lucide-react";

import type { JobDetails } from "@/types";

const HEADING_CLASS =
  "text-xs font-semibold tracking-wide text-text-secondary uppercase";

type Props = {
  job: JobDetails;
};

export function MatchScore({ job }: Props) {
  const groups = [
    {
      label: "You have",
      skills: job.matchedSkills,
      Icon: Check,
      tone: "bg-success-lightest text-success-foreground",
      empty: "No matching skills were listed.",
    },
    {
      label: "Gap skills",
      skills: job.missingSkills,
      Icon: X,
      tone: "bg-accent-muted text-accent",
      empty: "No gaps were found.",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-success-lightest">
            <Sparkles aria-hidden className="size-3.5 text-success" />
          </span>
          <h2 className={HEADING_CLASS}>AI Match Reasoning</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed font-medium wrap-break-word text-text-primary">
          {job.matchReason ?? "No reasoning was saved for this job."}
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h2 className={HEADING_CLASS}>Required Skills vs Your Profile</h2>
        <div className="mt-4 flex flex-col gap-3">
          {groups.map(({ label, skills, Icon, tone, empty }) => (
            <div key={label}>
              <h3 className="text-xs font-medium text-text-muted">{label}</h3>
              {skills.length === 0 ? (
                <p className="mt-2 text-xs text-text-secondary">{empty}</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li
                      key={skill}
                      className={`flex min-w-0 items-center gap-1 rounded-full px-[11.5px] py-1 text-xs font-medium ${tone}`}
                    >
                      <Icon aria-hidden className="size-3 shrink-0" />
                      <span className="min-w-0 wrap-break-word">{skill}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
