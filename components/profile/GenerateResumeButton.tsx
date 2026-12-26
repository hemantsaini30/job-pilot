"use client";

import { ExternalLink, FileText } from "lucide-react";
import { useState, useTransition } from "react";

const FAILED = "Could not generate your resume. Please try again.";

type Props = {
  /** Temporary link to a resume generated earlier, when there is one */
  initialUrl: string | null;
};

export function GenerateResumeButton({ initialUrl }: Props) {
  const [isGenerating, startGeneration] = useTransition();
  const [url, setUrl] = useState(initialUrl);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClick(): void {
    setError(null);
    setIsDone(false);

    startGeneration(async () => {
      try {
        const response = await fetch("/api/resume/generate", {
          method: "POST",
        });
        const result: {
          success: boolean;
          data?: { url: string };
          error?: string;
        } = await response.json();

        if (!result.success || !result.data) {
          setError(result.error ?? FAILED);
          return;
        }
        setUrl(result.data.url);
        setIsDone(true);
      } catch (error) {
        console.error("[GenerateResumeButton]", error);
        setError(FAILED);
      }
    });
  }

  return (
    <div className="mt-6 border-t border-border pt-4">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-text-secondary">
          Need a fresh document based on the fields below?
        </p>
        <button
          type="button"
          onClick={handleClick}
          disabled={isGenerating}
          className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90 disabled:cursor-default disabled:opacity-60"
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          {isGenerating ? "Generating..." : "Generate Resume from Profile"}
        </button>
      </div>
      {isDone && (
        <p role="status" className="mt-3 text-sm text-success-foreground">
          Resume generated from your saved profile. Check it before you send
          it.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-error">
          {error}
        </p>
      )}
      {url && !isGenerating && (
        // The link carries an access token, so PostHog must not record it
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="ph-no-capture mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
        >
          <ExternalLink aria-hidden className="size-4" />
          View generated resume
        </a>
      )}
    </div>
  );
}
