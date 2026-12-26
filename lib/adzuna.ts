import { z } from "zod";

export type AdzunaCountry = "us" | "gb" | "ca" | "au" | "in";

const COUNTRIES: Record<
  AdzunaCountry,
  { name: string; locale: string; currency: string }
> = {
  us: { name: "the United States", locale: "en-US", currency: "USD" },
  gb: { name: "the United Kingdom", locale: "en-US", currency: "GBP" },
  // en-US writes these as CA$ and A$, so they can't be mistaken for US dollars in a mixed list
  ca: { name: "Canada", locale: "en-US", currency: "CAD" },
  au: { name: "Australia", locale: "en-US", currency: "AUD" },
  in: { name: "India", locale: "en-IN", currency: "INR" },
};

const RESULTS_PER_SEARCH = 10;
const REQUEST_TIMEOUT_MS = 15_000;

export type JobListing = {
  externalId: string;
  title: string;
  company: string;
  location: string;
  /** Adzuna sends only the start of the advert */
  description: string;
  url: string;
  salary: string | null;
  jobType: "fulltime" | "parttime" | "contract" | null;
};

export type SearchLocation = {
  country: AdzunaCountry;
  /** The place to search within that country, or "" for all of it */
  where: string;
  isRemote: boolean;
};

export function getCountryName(country: AdzunaCountry): string {
  return COUNTRIES[country].name;
}

// Naming the country is enough to choose it, so the name is not also sent as a place
const COUNTRY_NAMES: Record<string, AdzunaCountry> = {
  us: "us",
  usa: "us",
  "united states": "us",
  "united states of america": "us",
  america: "us",
  uk: "gb",
  "united kingdom": "gb",
  "great britain": "gb",
  britain: "gb",
  canada: "ca",
  australia: "au",
  india: "in",
};

// Matches "London UK", but not "New England" or "New South Wales"
const TRAILING_COUNTRY =
  /\s(usa|us|united states|uk|united kingdom|canada|australia|india)$/;

// Places that pick a country and are still searched for by name. The first match wins, so regions
// come before cities: "London, Ontario" is in Canada
const PLACES: [AdzunaCountry, RegExp][] = [
  ["au", /\b(new south wales|queensland|western australia)\b/],
  ["ca", /\b(ontario|quebec|british columbia|alberta)\b/],
  ["gb", /^(england|scotland|wales|northern ireland)$/],
  [
    "gb",
    /\b(london|manchester|birmingham|edinburgh|glasgow|bristol|leeds|belfast)\b/,
  ],
  ["ca", /\b(toronto|vancouver|montreal|ottawa|calgary|edmonton)\b/],
  ["au", /\b(sydney|melbourne|brisbane|perth|adelaide|canberra)\b/],
  [
    "in",
    /\b(bangalore|bengaluru|mumbai|delhi|hyderabad|pune|chennai|kolkata|gurgaon|gurugram|noida|ahmedabad)\b/,
  ],
];

// "Birmingham, AL" is in the US. WA is left out because it is also Western Australia
const US_STATE =
  /^(al|ak|az|ar|ca|co|ct|de|fl|ga|hi|id|il|in|ia|ks|ky|la|me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|ri|sc|sd|tn|tx|ut|vt|va|wv|wi|wy|dc)$/;

const REMOTE = /\b(?:fully[\s-]+)?remote(?:ly)?\b/gi;

/** Works out which country's Adzuna to search, and what to ask it for */
export function readLocation(text: string): SearchLocation {
  const isRemote = text.search(REMOTE) !== -1;

  const parts = text
    .replace(REMOTE, " ")
    .split(/[,/|()]|\s-\s/)
    // Drops the words left over from "Remote in India"
    .map((part) =>
      part
        .replace(/\s+/g, " ")
        .trim()
        .replace(/^(in|or|and)\s+|\s+(in|or|and)$/gi, ""),
    )
    .filter((part) => part && part !== "-");

  let named: AdzunaCountry | undefined;
  const places: string[] = [];
  for (const part of parts) {
    const lower = part.toLowerCase().replace(/\./g, "");
    if (Object.hasOwn(COUNTRY_NAMES, lower)) {
      named = COUNTRY_NAMES[lower];
      continue;
    }
    const trailing = TRAILING_COUNTRY.exec(lower)?.[1];
    if (trailing) {
      named = COUNTRY_NAMES[trailing];
      places.push(part.slice(0, part.lastIndexOf(" ")));
      continue;
    }
    places.push(part);
  }

  const lowered = places.map((place) => place.toLowerCase());
  const inUsState = lowered.slice(1).some((place) => US_STATE.test(place));
  const fromPlace = inUsState
    ? "us"
    : PLACES.find(([, pattern]) =>
        lowered.some((place) => pattern.test(place)),
      )?.[0];

  return {
    country: named ?? fromPlace ?? "us",
    where: places.join(", "),
    isRemote,
  };
}

const optionalNumber = z.number().optional().catch(undefined);
const optionalText = z.string().optional().catch(undefined);
const namedPart = z
  .object({ display_name: z.string() })
  .catch({ display_name: "" });

const listingSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  title: z.string(),
  company: namedPart,
  location: namedPart,
  description: z.string().catch(""),
  // Saved and later opened as a link, so nothing but a web address is accepted
  redirect_url: z.url({ protocol: /^https?$/ }),
  salary_min: optionalNumber,
  salary_max: optionalNumber,
  contract_type: optionalText,
  contract_time: optionalText,
});

const responseSchema = z.object({ results: z.array(z.unknown()) });

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

// Titles and descriptions can arrive with highlighting tags and entities in them
function toPlainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();
}

function formatSalary(
  min: number | undefined,
  max: number | undefined,
  country: AdzunaCountry,
): string | null {
  const values = [min, max].filter(
    (value): value is number => value !== undefined && value > 0,
  );
  if (values.length === 0) return null;

  const { locale, currency } = COUNTRIES[country];
  const format = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const print = (value: number): string =>
    format
      .format(value < 1000 ? value : Math.round(value / 1000) * 1000)
      .replace("K", "k");

  const low = print(Math.min(...values));
  const high = print(Math.max(...values));
  return low === high ? low : `${low} - ${high}`;
}

function toJobType(
  contractType: string | undefined,
  contractTime: string | undefined,
): JobListing["jobType"] {
  if (contractType === "contract") return "contract";
  if (contractTime === "part_time") return "parttime";
  if (contractTime === "full_time") return "fulltime";
  return null;
}

async function requestJobs(
  what: string,
  where: string,
  country: AdzunaCountry,
): Promise<unknown> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    throw new Error("ADZUNA_APP_ID or ADZUNA_APP_KEY is not set");
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what,
    category: "it-jobs",
    results_per_page: String(RESULTS_PER_SEARCH),
    "content-type": "application/json",
  });
  if (where) params.set("where", where);

  // The address holds the keys, so it must not reach a log through an error
  let response: Response;
  try {
    response = await fetch(
      `https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params}`,
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
    );
  } catch {
    throw new Error("Could not reach Adzuna");
  }
  if (!response.ok) throw new Error(`Adzuna API error: ${response.status}`);

  return response.json();
}

/** IT jobs matching the search. A listing that cannot be saved is left out */
export async function searchJobs(
  what: string,
  where: string,
  country: AdzunaCountry,
): Promise<JobListing[]> {
  const { results } = responseSchema.parse(
    await requestJobs(what, where, country),
  );
  const listings = new Map<string, JobListing>();

  for (const result of results) {
    const parsed = listingSchema.safeParse(result);
    if (!parsed.success) continue;
    const job = parsed.data;
    const title = toPlainText(job.title);
    if (!title) continue;

    listings.set(job.id, {
      externalId: job.id,
      title,
      company: toPlainText(job.company.display_name) || "Unknown company",
      location: toPlainText(job.location.display_name),
      description: toPlainText(job.description),
      url: job.redirect_url,
      salary: formatSalary(job.salary_min, job.salary_max, country),
      jobType: toJobType(job.contract_type, job.contract_time),
    });
  }

  return [...listings.values()];
}
