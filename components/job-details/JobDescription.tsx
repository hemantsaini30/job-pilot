import { ExternalLink, FileText } from "lucide-react";

// Adzuna's API sends only the start of an advert, and ends it with an ellipsis
const CUT_SHORT = /(…|\.\.\.)$/;

type Props = {
  description: string | null;
  postUrl: string | null;
};

export function JobDescription({ description, postUrl }: Props) {
  const isExcerpt = description !== null && CUT_SHORT.test(description);

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface-secondary">
          <FileText aria-hidden className="size-3.5 text-text-secondary" />
        </span>
        <h2 className="text-base font-semibold text-text-primary">
          Job Description
        </h2>
      </div>
      <p className="mt-5 text-sm leading-relaxed font-medium wrap-break-word text-text-primary">
        {description ?? "This listing came without a description."}
      </p>
      {isExcerpt && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-sm text-text-secondary">
            This is only the start of the advert. Adzuna does not send the rest.
          </p>
          {postUrl && (
            <a
              href={postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-fit items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
            >
              <ExternalLink aria-hidden className="size-4" />
              Read the full description
            </a>
          )}
        </div>
      )}
    </section>
  );
}
