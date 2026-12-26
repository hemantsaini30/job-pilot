import type { JobListView } from "@/types";

export const JOBS_PER_PAGE = 20;

const MATCH_FILTERS = ["all", "high", "low"] as const;
const SORTS = ["score", "newest", "oldest"] as const;

type SearchParams = Record<string, string | string[] | undefined>;

/** The first option is the default, used for a missing or unknown value */
function pick<Option extends string>(
  options: readonly [Option, ...Option[]],
  value: unknown,
): Option {
  return options.find((option) => option === value) ?? options[0];
}

export function readJobListView(params: SearchParams): JobListView {
  const first = (name: string): string => [params[name]].flat()[0] ?? "";
  const page = Number(first("page"));

  return {
    query: first("q").trim().slice(0, 100),
    match: pick(MATCH_FILTERS, first("match")),
    sort: pick(SORTS, first("sort")),
    page: Number.isInteger(page) && page > 0 && page <= 10_000 ? page : 1,
  };
}

/** The Find Jobs address for a view. Defaults are left out */
export function jobListUrl({ query, match, sort, page }: JobListView): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (match !== MATCH_FILTERS[0]) params.set("match", match);
  if (sort !== SORTS[0]) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));

  const text = params.toString();
  return text ? `/find-jobs?${text}` : "/find-jobs";
}

/** A job's page, carrying the view so that Back to Jobs can return to it */
export function jobDetailsUrl(id: string, view: JobListView): string {
  const list = jobListUrl(view);
  return `/find-jobs/${id}${list.slice("/find-jobs".length)}`;
}

/** A PostgREST `or` filter: company or title contains the text, in any case */
export function companyOrTitleContains(text: string): string {
  // A regex match, not ilike: PostgREST reads every * in an ilike value as a wildcard
  const pattern = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Quoted so that commas and brackets are not read as filter syntax
  const value = `"${pattern.replace(/["\\]/g, "\\$&")}"`;

  return `company.imatch.${value},title.imatch.${value}`;
}
