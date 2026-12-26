import type { Page, Stagehand, StagehandBrowser } from "@browserbasehq/stagehand";
import { z } from "zod";

import { logFailure } from "@/agent/log-failure";
import { launchBrowser, searchWeb } from "@/lib/browserbase";
import {
  pickHomepages,
  pickSubpages,
  type PageLink,
} from "@/lib/company-website";
import { createStagehand } from "@/lib/stagehand";

// The session ends after 120 seconds, so no page is started late in it
const BROWSING_BUDGET_MS = 75_000;
const LOAD_TIMEOUT_MS = 20_000;
const SETTLE_TIMEOUT_MS = 5_000;
const EXTRACT_TIMEOUT_MS = 30_000;
const MAX_COMPANY_LENGTH = 100;

// Read from the page itself: asked for links, the model returned broken ones
const LINKS_SCRIPT = `Array.from(document.querySelectorAll("a[href]"), (a) => ({
  href: String(a.href),
  text: (a.textContent || "").trim().slice(0, 60),
}))`;

const FAILURE = {
  source: "agent/company-site",
  summary: "Company website research failed",
};

const homeSchema = z.object({
  isSameCompany: z
    .boolean()
    .describe("Whether this is the named company's own website"),
  oneLiner: z.string().describe("What the company does in one sentence"),
  productSummary: z.string().describe("What they build/sell and who it's for"),
  signals: z
    .array(z.string())
    .describe("Funding, notable customers, scale, mission, recent news"),
});

const pageSchema = z.object({
  keyPoints: z.array(z.string()),
  technologies: z
    .array(z.string())
    .describe("Specific languages, frameworks, tools, platforms"),
  valuesOrCulture: z
    .array(z.string())
    .describe("Stated values, working style, team norms"),
  notable: z
    .array(z.string())
    .describe("Customers, funding, scale, projects, awards"),
});

const PAGE_INSTRUCTION =
  "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.";

function homeInstruction(company: string): string {
  const name = JSON.stringify(company.slice(0, MAX_COMPANY_LENGTH));
  return `This should be the homepage of the company ${name}. isSameCompany is true only when the site clearly belongs to that company: not a job board, a directory, a parked domain or a different business with a similar name. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches).`;
}

export type SiteResearch = {
  homepage: Omit<z.infer<typeof homeSchema>, "isSameCompany"> | null;
  pages: z.infer<typeof pageSchema>[];
  /** The pages that were read */
  sources: string[];
};

async function open(page: Page, address: string): Promise<void> {
  const response = await page.goto(address, {
    waitUntil: "domcontentloaded",
    timeout: LOAD_TIMEOUT_MS,
  });
  if (response && response.status() >= 400) {
    throw new Error(`${address} answered ${response.status()}`);
  }
  // Sites built in the browser fill in after loading. One that never goes quiet is read as it is
  await page
    .waitForLoadState("networkidle", SETTLE_TIMEOUT_MS)
    .catch(() => {});
}

/**
 * Finds the company's website and reads its home page and up to three more, in one browser session.
 * Never throws: whatever could not be read is left out
 */
export async function readCompanySite(
  company: string,
  userId: string,
  jobId: string,
): Promise<SiteResearch> {
  const research: SiteResearch = { homepage: null, pages: [], sources: [] };
  const log = (error: unknown): Promise<void> =>
    logFailure(FAILURE, userId, error, undefined, jobId);

  let browser: StagehandBrowser | undefined;
  let stagehand: Stagehand | undefined;
  try {
    const homepages = pickHomepages(
      company,
      // The search takes at most 200 characters
      await searchWeb(`${company.slice(0, MAX_COMPANY_LENGTH)} official website`),
    );
    // No likely site, so no browser time is spent
    if (homepages.length === 0) return research;

    browser = await launchBrowser();
    const deadline = Date.now() + BROWSING_BUDGET_MS;
    stagehand = await createStagehand(browser);
    const page = await stagehand.browser.context.activePage();
    if (!page) throw new Error("The browser opened without a page");

    for (const address of homepages) {
      if (Date.now() > deadline) break;
      try {
        await open(page, address);
        const { data } = await stagehand.extract(
          homeInstruction(company),
          homeSchema,
          { timeout: EXTRACT_TIMEOUT_MS },
        );
        const { isSameCompany, ...homepage } = data;
        if (!isSameCompany) continue;
        if (!homepage.oneLiner && !homepage.productSummary) continue;

        research.homepage = homepage;
        research.sources.push(await page.url());
        break;
      } catch (error) {
        await log(error);
      }
    }

    const [home] = research.sources;
    if (!home) return research;

    const links = await page.evaluate<PageLink[]>(LINKS_SCRIPT);
    for (const address of pickSubpages(home, links)) {
      if (Date.now() > deadline) break;
      try {
        await open(page, address);
        const { data } = await stagehand.extract(PAGE_INSTRUCTION, pageSchema, {
          timeout: EXTRACT_TIMEOUT_MS,
        });
        research.pages.push(data);
        research.sources.push(await page.url());
      } catch (error) {
        await log(error);
      }
    }
  } catch (error) {
    await log(error);
  } finally {
    await stagehand?.close().catch(log);
    await browser?.close().catch(log);
  }

  return research;
}
