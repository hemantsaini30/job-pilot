import { createSupabaseServer } from "@/lib/supabase-server";

type Failure = {
  /** Console prefix */
  source: string;
  /** Start of the agent_logs message */
  summary: string;
};

/** Records an agent failure. Pass the error only: a user's details must never reach a log */
export async function logFailure(
  { source, summary }: Failure,
  userId: string,
  error: unknown,
  runId?: string,
  jobId?: string,
): Promise<void> {
  console.error(`[${source}]`, error);
  try {
    const supabase = await createSupabaseServer();
    const reason = error instanceof Error ? error.message : "Unknown error";
    const { error: logError } = await supabase.from("agent_logs").insert({
      user_id: userId,
      run_id: runId,
      job_id: jobId,
      level: "error",
      message: `${summary}: ${reason.slice(0, 300)}`,
    });
    if (logError) console.error(`[${source}]`, logError);
  } catch (logError) {
    console.error(`[${source}]`, logError);
  }
}
