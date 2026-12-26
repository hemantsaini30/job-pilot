// The bucket enforces the same size and type, so changing one here needs a migration too
export const RESUME_BUCKET = "resumes";
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
/** How long a signed link to a resume works */
export const RESUME_LINK_SECONDS = 3600;

export function resumePath(userId: string): string {
  return `${userId}/resume.pdf`;
}

// Kept apart from the upload, so generating never replaces the user's own file
export const GENERATED_RESUME_FILE = "generated.pdf";

export function generatedResumePath(userId: string): string {
  return `${userId}/${GENERATED_RESUME_FILE}`;
}
