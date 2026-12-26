"use client";

import { Sparkles } from "lucide-react";
import { useState, useTransition } from "react";

import type { ResumeExtraction } from "@/types";

const FAILED = "Could not read your resume. Please try again.";

type Props = {
  disabled: boolean;
  onExtracted: (resume: ResumeExtraction) => void;
};

export function ExtractResumeButton({ disabled, onExtracted }: Props) {
  const [isExtracting, startExtraction] = useTransition();
  const [isFilled, setIsFilled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClick(): void {
    setError(null);
    setIsFilled(false);

    startExtraction(async () => {
      try {
        const response = await fetch("/api/resume/extract", { method: "POST" });
        const result: {
          success: boolean;
          data?: ResumeExtraction;
          error?: string;
        } = await response.json();

        if (!result.success || !result.data) {
          setError(result.error ?? FAILED);
          return;
        }
        onExtracted(result.data);
        setIsFilled(true);
      } catch (error) {
        console.error("[ExtractResumeButton]", error);
        setError(FAILED);
      }
    });
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isExtracting}
        className="flex h-[41px] cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-text-dark shadow-sm hover:bg-surface-secondary disabled:cursor-default disabled:opacity-60"
      >
        <Sparkles aria-hidden className="size-4 shrink-0 text-accent" />
        {isExtracting ? "Extracting..." : "Extract from Resume"}
      </button>
      {isFilled && (
        <p role="status" className="mt-2 text-sm text-success-foreground">
          Form filled from your resume. Review it, then click Save Profile.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
