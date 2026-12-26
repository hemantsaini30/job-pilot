import { z } from "zod";

import { getPostHogConfig } from "@/lib/posthog-config";
import posthogProject from "@/posthog.json";

// PostHog stops a query at 10 seconds. A dashboard is not worth waiting that long for
const TIMEOUT_MS = 8000;

/**
 * Runs a HogQL query and returns its rows, or null when they could not be read.
 * Server only: it uses a secret key. Pass user input through `values`, never into the query text
 */
export async function queryPostHog<Row>(
  name: string,
  query: string,
  values: Record<string, string>,
  rowSchema: z.ZodType<Row>,
): Promise<Row[] | null> {
  const apiKey = process.env.POSTHOG_PERSONAL_API_KEY?.trim();
  const config = getPostHogConfig();

  if (!apiKey || !config) {
    console.warn(
      "[lib/posthog-query] Set POSTHOG_PERSONAL_API_KEY and the two NEXT_PUBLIC_POSTHOG variables to read events",
    );
    return null;
  }

  // Events go to us.i.posthog.com, but queries are answered by us.posthog.com
  const host = config.host.replace(".i.posthog.com", ".posthog.com");

  try {
    const response = await fetch(
      `${host}/api/projects/${posthogProject.projectId}/query/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: { kind: "HogQLQuery", query, values },
          name,
          // A cached answer would leave out a search that just finished
          refresh: "force_blocking",
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      console.error(
        "[lib/posthog-query]",
        response.status,
        await response.text(),
      );
      return null;
    }

    return z.object({ results: z.array(rowSchema) }).parse(await response.json())
      .results;
  } catch (error) {
    console.error("[lib/posthog-query]", error);
    return null;
  }
}
