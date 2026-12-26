import { browserbase } from "@browserbasehq/stagehand";

const SESSION_SECONDS = 120;
const SEARCH_RESULTS = 10;

// Server only: the key must never reach the browser
function readApiKey(): string {
  const apiKey = process.env.BROWSERBASE_API_KEY;
  if (!apiKey) throw new Error("BROWSERBASE_API_KEY is not set");
  return apiKey;
}

/** Web search results, best first */
export async function searchWeb(query: string): Promise<string[]> {
  const { results } = await browserbase.search({
    apiKey: readApiKey(),
    query,
    numResults: SEARCH_RESULTS,
  });
  return results.map((result) => result.url);
}

/** A cloud browser that ends by itself if nothing closes it */
export function launchBrowser() {
  return browserbase.launch({
    apiKey: readApiKey(),
    projectId: process.env.BROWSERBASE_PROJECT_ID,
    api_timeout: SESSION_SECONDS,
  });
}
