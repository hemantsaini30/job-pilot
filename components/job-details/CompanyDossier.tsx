import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";

import type { CompanyDossier as Dossier } from "@/types";

type Props = {
  company: string;
  dossier: Dossier;
};

const HEADING_CLASS =
  "text-xs font-semibold tracking-wide uppercase text-text-secondary";
const BODY_CLASS = "text-sm leading-relaxed font-medium text-text-primary";

const nothing = <p className="mt-2 text-sm text-text-muted">Nothing found.</p>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className={HEADING_CLASS}>{title}</h3>
      {children}
    </div>
  );
}

function Paragraph({ text }: { text: string }) {
  return text ? <p className={`mt-2 ${BODY_CLASS}`}>{text}</p> : nothing;
}

function Bullets({ items }: { items: string[] }) {
  if (items.length === 0) return nothing;
  return (
    <ul
      className={`mt-2 list-disc space-y-1.5 pl-5 marker:text-text-muted ${BODY_CLASS}`}
    >
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function CompanyDossier({ company, dossier }: Props) {
  return (
    <div className="flex flex-col gap-6 p-6 wrap-break-word">
      {dossier.sources.length === 0 && (
        <p className="rounded-lg border border-border bg-surface-secondary p-4 text-sm text-text-secondary">
          We couldn&apos;t read {company}&apos;s website, so this is based on the
          advert and your profile.
        </p>
      )}

      <Section title="Company Overview">
        <Paragraph text={dossier.companyOverview} />
      </Section>

      <Section title="Tech Stack">
        {dossier.techStack.length === 0 ? (
          nothing
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {dossier.techStack.map((item, index) => (
              <li
                key={index}
                className="rounded-full border border-border bg-surface-secondary px-[11.5px] py-1 text-xs font-medium text-text-dark"
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Culture">
        <Bullets items={dossier.culture} />
      </Section>

      <Section title="Why This Role">
        <Paragraph text={dossier.whyThisRole} />
      </Section>

      <div className="rounded-lg bg-accent-muted p-4">
        <Section title="Your Edge">
          <Bullets items={dossier.yourEdge} />
        </Section>
      </div>

      <Section title="Gaps to Address">
        <Bullets items={dossier.gapsToAddress} />
      </Section>

      <Section title="Smart Questions">
        <Bullets items={dossier.smartQuestions} />
      </Section>

      <Section title="Interview Prep">
        <Bullets items={dossier.interviewPrep} />
      </Section>

      <div className="border-t border-border pt-4">
        <Section title="Sources">
          {dossier.sources.length === 0 ? (
            <p className="mt-2 text-xs text-text-muted">No pages were read.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-xs text-text-secondary">
              {dossier.sources.map((source) => (
                <li key={source}>
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 hover:text-accent"
                  >
                    <span className="min-w-0 break-all">{source}</span>
                    <ExternalLink aria-hidden className="size-3 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}
