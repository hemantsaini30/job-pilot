import { Stagehand, type StagehandBrowser } from "@browserbasehq/stagehand";

import { GEMINI_MODEL } from "@/lib/gemini";

/**
 * Stagehand calls Gemini itself, from the cloud browser, where `store: false` cannot be set.
 * Give it public web pages only, never anything about the user
 */
export function createStagehand(browser: StagehandBrowser): Promise<Stagehand> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  return Stagehand.create({
    browser,
    model: { modelName: `google/${GEMINI_MODEL}`, apiKey },
    // The cache lookup timed out in testing, adding about 9 seconds to a page
    cache: false,
    logging: { level: "error" },
  });
}
