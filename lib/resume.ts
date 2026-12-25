// The bucket enforces the same size and type, so changing one here needs a migration too
export const RESUME_BUCKET = "resumes";
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function resumePath(userId: string): string {
  return `${userId}/resume.pdf`;
}
