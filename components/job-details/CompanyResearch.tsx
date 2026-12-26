import { Building2 } from "lucide-react";

import { CompanyDossier } from "@/components/job-details/CompanyDossier";
import { ResearchButton } from "@/components/job-details/ResearchButton";
import type { CompanyDossier as Dossier } from "@/types";

type Props = {
  jobId: string;
  company: string;
  dossier: Dossier | null;
};

export function CompanyResearch({ jobId, company, dossier }: Props) {
  return (
    <section className="rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-muted">
            <Building2 aria-hidden className="size-3.5 text-accent" />
          </span>
          <h2 className="text-base font-semibold text-text-primary">
            Company Research
          </h2>
        </div>
        {/* Research that read the website is final */}
        {!dossier?.sources.length && (
          <ResearchButton jobId={jobId} isRetry={dossier !== null} />
        )}
      </div>
      {dossier ? (
        <CompanyDossier company={company} dossier={dossier} />
      ) : (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg bg-surface-secondary">
            <Building2 aria-hidden className="size-6 text-text-muted" />
          </span>
          <h3 className="mt-3 text-sm font-medium text-text-primary">
            No research yet
          </h3>
          <p className="mt-1 max-w-[312px] text-sm wrap-break-word text-text-muted">
            Click “Research Company” to let the AI browse {company}&apos;s public
            pages and build a dossier.
          </p>
        </div>
      )}
    </section>
  );
}
