"use client";

import { RotateCw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  jobId: string;
  /** A dossier is saved, but the company's website could not be read for it */
  isRetry: boolean;
};

const FAILED = "Could not research this company right now. Please try again.";
const STILL_UNREAD = "The website still couldn't be read.";

export function ResearchButton({ jobId, isRetry }: Props) {
  const router = useRouter();
  const [isResearching, startResearch] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function handleClick(): void {
    setError(null);
    setNotice(null);

    startResearch(async () => {
      try {
        const response = await fetch("/api/agent/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId }),
        });
        const result: {
          success: boolean;
          data?: { websiteRead: boolean };
          error?: string;
        } = await response.json();

        if (!result.success || !result.data) {
          setError(result.error ?? FAILED);
        } else if (isRetry && !result.data.websiteRead) {
          setNotice(STILL_UNREAD);
        }
        // Also after "already researched", so a page left open shows the dossier
        router.refresh();
      } catch (error) {
        console.error("[ResearchButton]", error);
        setError(FAILED);
      }
    });
  }

  const Icon = isRetry ? RotateCw : Search;
  const label = isRetry ? "Try again" : "Research Company";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isResearching}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-accent px-[15px] text-sm font-medium text-accent-foreground hover:opacity-90 disabled:cursor-default disabled:opacity-60"
      >
        <Icon aria-hidden className="size-4" />
        {isResearching ? "Researching..." : label}
      </button>
      {/* Always present, so that what appears in it is announced */}
      <p role="status" className="basis-full text-sm text-text-secondary empty:hidden">
        {isResearching
          ? "Reading the company's website. This can take a minute or two."
          : notice}
      </p>
      {error && (
        <p role="alert" className="basis-full text-sm text-error">
          {error}
        </p>
      )}
    </>
  );
}
