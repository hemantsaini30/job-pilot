import { RESUME_BUCKET, resumePath } from "@/lib/resume";
import { supabase } from "@/lib/supabase-client";

// The file goes straight from the browser to Storage, because a Server Action only takes 1MB
export async function uploadResume(
  userId: string,
  file: File,
): Promise<{ success: boolean }> {
  const { error } = await supabase.storage
    .from(RESUME_BUCKET)
    .upload(resumePath(userId), file, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (error) {
    console.error("[lib/resume-storage]", error);
    return { success: false };
  }
  return { success: true };
}
