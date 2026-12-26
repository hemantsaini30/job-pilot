/** Choosing which pages to read for a company. No network here */

export type PageLink = { href: string; text: string };

const MAX_CANDIDATES = 2;
const MAX_SUBPAGES = 3;

const LEGAL_WORDS = new Set([
  "the",
  "inc",
  "llc",
  "llp",
  "ltd",
  "limited",
  "pvt",
  "private",
  "pty",
  "plc",
  "gmbh",
  "corp",
  "corporation",
  "co",
  "company",
]);

// Too common to tell one company from another
const GENERIC_WORDS = new Set([
  "technologies",
  "technology",
  "tech",
  "solutions",
  "software",
  "services",
  "systems",
  "labs",
  "group",
  "holdings",
  "consulting",
  "global",
  "digital",
  "india",
]);

// Sites that write about companies, matched on the name before the suffix
const OTHER_PEOPLES_SITES = new Set([
  "adzuna",
  "ambitionbox",
  "bloomberg",
  "builtin",
  "crunchbase",
  "dnb",
  "facebook",
  "github",
  "glassdoor",
  "indeed",
  "indiamart",
  "instagram",
  "justdial",
  "levels",
  "linkedin",
  "medium",
  "monster",
  "naukri",
  "pitchbook",
  "reddit",
  "reed",
  "rocketreach",
  "seek",
  "totaljobs",
  "tracxn",
  "trustpilot",
  "twitter",
  "wellfound",
  "wikipedia",
  "x",
  "youtube",
  "zaubacorp",
  "ziprecruiter",
  "zoominfo",
]);

// "co.uk" and "com.au" are one suffix, not a name and a suffix
const SECOND_LEVEL = new Set(["ac", "co", "com", "gov", "net", "org"]);

function rootDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split(".");
  const hasLongSuffix =
    parts.length > 2 &&
    parts[parts.length - 1].length === 2 &&
    SECOND_LEVEL.has(parts[parts.length - 2]);
  return parts.slice(hasLongSuffix ? -3 : -2).join(".");
}

function toWords(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function looksLikeName(label: string, company: string): boolean {
  const all = toWords(company).filter((word) => !LEGAL_WORDS.has(word));
  const distinct = all.filter((word) => !GENERIC_WORDS.has(word));
  const words = distinct.length > 0 ? distinct : all;
  if (words.length === 0) return false;

  const squashed = label.replace(/-/g, "");
  const [first] = words;
  return (
    squashed === first ||
    squashed.includes(words.join("")) ||
    (first.length >= 4 && squashed.includes(first)) ||
    // Tata Consultancy Services is at tcs.com
    (all.length >= 3 && squashed === all.map((word) => word[0]).join(""))
  );
}

/** Home pages that could be the company's own, from search results, best first */
export function pickHomepages(company: string, results: string[]): string[] {
  const homepages = new Set<string>();

  for (const result of results) {
    if (!URL.canParse(result)) continue;
    const domain = rootDomain(new URL(result).hostname);
    const [label] = domain.split(".");
    // A company that is itself one of these sites is still allowed its own
    const isOwnName = toWords(company).join("") === label;
    if (OTHER_PEOPLES_SITES.has(label) && !isOwnName) continue;
    if (looksLikeName(label, company)) homepages.add(`https://${domain}`);
  }

  return [...homepages].slice(0, MAX_CANDIDATES);
}

// In the order they are worth reading
const PAGE_KINDS: RegExp[] = [
  /^(about([-_ ]?us)?|company|who[-_ ]we[-_ ]are|our[-_ ]story|mission)$/,
  /^(engineering([-_ ]blog)?|technology|tech([-_ ]blog)?|handbook)$/,
  /^(culture|values|our[-_ ]values|team|people|life([-_ ]at[-_ ].+)?)$/,
  /^(blog|news|newsroom)$/,
  /^(products?|platform|solutions|features)$/,
  /^(careers?|jobs|join([-_ ]us)?)$/,
];

/** Up to three pages of the same site worth reading after its home page */
export function pickSubpages(homepage: string, links: PageLink[]): string[] {
  const home = new URL(homepage);
  const best: (string | undefined)[] = PAGE_KINDS.map(() => undefined);

  for (const link of links) {
    if (!URL.canParse(link.href)) continue;
    const url = new URL(link.href);
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    if (rootDomain(url.hostname) !== rootDomain(home.hostname)) continue;

    const path = url.pathname.replace(/\/+$/, "").toLowerCase();
    const isSameHost = url.hostname === home.hostname;
    if (isSameHost && path === home.pathname.replace(/\/+$/, "").toLowerCase()) {
      continue;
    }
    // engineering.example.com and blog.example.com carry their kind in the host
    const names = [
      path.split("/").pop() ?? "",
      isSameHost ? "" : url.hostname.split(".")[0],
      link.text.trim().toLowerCase(),
    ];
    const kind = PAGE_KINDS.findIndex((pattern) =>
      names.some((name) => pattern.test(name)),
    );
    if (kind === -1) continue;

    const address = `${url.origin}${path}`;
    // The shortest address is the section itself, not an article inside it
    const current = best[kind];
    if (!current || address.length < current.length) best[kind] = address;
  }

  return [...new Set(best.filter((url) => url !== undefined))].slice(
    0,
    MAX_SUBPAGES,
  );
}
