"use client";

import { CloudUpload, ExternalLink, FileText } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import {
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { saveResumePath } from "@/actions/profile";
import { ExtractResumeButton } from "@/components/profile/ExtractResumeButton";
import { CARD_CLASS } from "@/components/profile/field-styles";
import { MAX_RESUME_BYTES } from "@/lib/resume";
import { uploadResume } from "@/lib/resume-storage";
import type { ResumeExtraction } from "@/types";

const UPLOAD_FAILED = "Could not upload your resume. Please try again.";

type Props = {
  userId: string;
  hasResume: boolean;
  /** Temporary link to the stored resume, when one could be made */
  resumeUrl: string | null;
  onExtracted: (resume: ResumeExtraction) => void;
};

export function ResumeUpload({
  userId,
  hasResume,
  resumeUrl,
  onExtracted,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, startUpload] = useTransition();
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function selectFile(file: File | undefined): void {
    if (!file || isUploading) return;

    if (file.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setError("That file is larger than 5MB. Please choose a smaller one.");
      return;
    }

    setError(null);
    setPickedName(file.name);

    startUpload(async () => {
      try {
        const upload = await uploadResume(userId, file);
        if (!upload.success) {
          setError(UPLOAD_FAILED);
          return;
        }
        const saved = await saveResumePath();
        if (!saved.success) {
          setError(saved.error ?? UPLOAD_FAILED);
          return;
        }
        setUploadedName(file.name);
      } catch (error) {
        unstable_rethrow(error);
        console.error("[ResumeUpload]", error);
        setError(UPLOAD_FAILED);
      }
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    selectFile(event.target.files?.[0]);
    // Lets the same file be chosen again
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>): void {
    // Moving onto a child also fires dragleave
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  let title = "Click to upload or drag and drop";
  let hint = "PDF formatting only. Maximum file size 5MB.";
  if (isUploading) {
    title = `Uploading ${pickedName}...`;
    hint = "Please keep this page open.";
  } else if (uploadedName) {
    title = uploadedName;
    hint = "Uploaded. Click or drop another PDF to replace it.";
  } else if (hasResume) {
    title = "Your resume is uploaded";
    hint = "Click or drop a new PDF to replace it. Maximum file size 5MB.";
  }

  return (
    <section className={CARD_CLASS}>
      <h2 className="text-lg font-semibold text-text-primary">Resume</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Upload an existing resume to auto-fill the profile, or generate a new
        tailored one from your details below.
      </p>

      {/* ph-no-capture keeps the file name out of PostHog. It is needed here as well as
          below: session recording reads the input's value */}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleChange}
        className="ph-no-capture hidden"
      />
      {/* The button inside is the keyboard control. Its click bubbles up to here.
          ph-no-capture keeps the file name out of PostHog */}
      <div
        onClick={() => {
          if (!isUploading) inputRef.current?.click();
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-busy={isUploading}
        className={`ph-no-capture mt-6 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center ${
          isDragging
            ? "border-accent bg-accent-muted"
            : "border-border bg-surface-secondary"
        }`}
      >
        <span className="flex size-14 items-center justify-center rounded-full border border-border bg-surface shadow-sm">
          <CloudUpload
            aria-hidden
            strokeWidth={1.75}
            className="size-7 text-accent"
          />
        </span>
        <p
          role="status"
          className="mt-4 max-w-full text-base font-semibold break-words text-text-primary"
        >
          {title}
        </p>
        <p className="mt-1 text-sm text-text-secondary">{hint}</p>
        <button
          type="button"
          disabled={isUploading}
          className="mt-6 h-[41px] cursor-pointer rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-text-dark shadow-sm hover:bg-surface-secondary disabled:cursor-default disabled:opacity-60"
        >
          {isUploading ? "Uploading..." : "Select Resume"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
      {resumeUrl && (
        // The link carries an access token, so PostHog must not record it
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ph-no-capture mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
        >
          <ExternalLink aria-hidden className="size-4" />
          View current resume
        </a>
      )}
      {(hasResume || uploadedName) && (
        // A new upload gets a new key, which clears the last resume's message
        <ExtractResumeButton
          key={uploadedName}
          disabled={isUploading}
          onExtracted={onExtracted}
        />
      )}

      <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
        <p className="text-sm text-text-secondary">
          Need a fresh document based on the fields below?
        </p>
        {/* Generating arrives with feature 08 */}
        <button
          type="button"
          className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90"
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          Generate Resume from Profile
        </button>
      </div>
    </section>
  );
}
