# Library Docs

Project-specific usage patterns for every third party library in this project. This file only covers how we use each library in this specific project — rules, patterns, and constraints specific to JobPilot.

Read the relevant section before implementing any feature that touches these libraries.

---

## Before Using Any Library

Before implementing any feature that uses a third party library:

1. **Check AGENTS.md** at the project root — it lists every skill installed for this project and how to use them. Skills contain up-to-date API documentation, usage patterns, and best practices specific to this codebase.

2. **Check if an MCP server is configured** for that library. Some tools have MCP servers that give the AI agent direct access to documentation, logs, and debugging tools. If an MCP server is available — use it before falling back to general knowledge.

3. **Read this file** for project-specific patterns that override general library knowledge.

The order of authority is:

```
MCP server (real-time docs) → Skills via AGENTS.md → This file (project rules) → General training knowledge
```

Never rely on general training knowledge alone for library APIs — they change frequently and training data may be outdated.

---

## Supabase

**Check first:** Check AGENTS.md for an installed Supabase skill. If a Supabase MCP server is configured — use it. The skill/MCP will have the latest API patterns.

Packages: `@supabase/supabase-js` and `@supabase/ssr`. Keys: use the publishable key (`sb_publishable_...`), not the legacy `anon` key. No secret key is needed in this project — every query runs as the signed-in user, so row level security applies.

### Client vs Server

Two separate instances — never mix them:

```typescript
// lib/supabase-client.ts — browser context only
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

export const supabase = createBrowserClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
```

```typescript
// lib/supabase-server.ts — server context only
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export const createSupabaseServer = async () => {
  const cookieStore = await cookies();
  // The client reads the clock as soon as it is created, which is not allowed while prerendering
  await io();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot write cookies. proxy.ts refreshes the session instead.
          }
        },
      },
    },
  );
};
```

**Rules:**

- Browser client — Client Components, browser-side auth state, realtime subscriptions, and the resume
  upload (through `lib/resume-storage.ts`, never from a component directly)
- Server client — Server Components, API routes, Server Actions, agent functions
- Never use browser client in server context
- Never use server client in browser context
- Create a new server client for every request — never store it in a module variable
- `cacheComponents` is on — anything that reads cookies must render inside `<Suspense>`
- Keep the `await io()`. Without it a signed-in page logs a `Date.now()` prerender error, which the build and signed-out testing do not show

---

### Session Refresh + Route Protection

```typescript
// proxy.ts — project root
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase-proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

```typescript
// lib/supabase-proxy.ts — the file also sends signed-in visitors from /login to /dashboard
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/dashboard", "/profile", "/find-jobs"];

export async function updateSession(
  request: NextRequest,
): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Nothing may run between createServerClient and getClaims, or users get signed out at random
  const { data } = await supabase.auth.getClaims();

  // Redirecting a Server Action breaks it, so actions check the user themselves
  if (request.method === "POST" && request.headers.has("next-action")) {
    return response;
  }

  const isProtected = PROTECTED_ROUTES.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  );

  if (!data?.claims && isProtected) {
    const redirectResponse = NextResponse.redirect(
      new URL("/login", request.url),
    );
    response.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));
    // Stops a CDN caching a response that carries session cookies
    ["Cache-Control", "Expires", "Pragma"].forEach((header) => {
      const value = response.headers.get(header);
      if (value) redirectResponse.headers.set(header, value);
    });
    return redirectResponse;
  }

  return response;
}
```

---

### Auth

```typescript
// Sign in — Client Component. provider is "google" or "github"
await supabase.auth.signInWithOAuth({
  provider,
  options: { redirectTo: `${window.location.origin}/callback` },
});
```

```typescript
// app/(auth)/callback/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    console.error("[auth/callback]", error);
  }

  return NextResponse.redirect(new URL("/login", request.url));
}
```

```typescript
// Get current user in server context
const supabase = await createSupabaseServer();
const { data } = await supabase.auth.getClaims();
const userId = data?.claims?.sub;
if (!userId) redirect("/login");
```

**Rules:**

- Use `getClaims()` to protect pages and data — it verifies the token
- Never trust `getSession()` in server code — it does not verify the cookie
- Use `getUser()` only when a fresh user record is needed
- Check the user inside every API route and Server Action — `proxy.ts` alone is not enough
- The `/callback` URL must be on the redirect allow list in the Supabase dashboard

---

### DB Queries

```typescript
// Read
const { data, error } = await supabase
  .from("jobs")
  .select("*")
  .eq("user_id", userId)
  .order("found_at", { ascending: false });

// Insert
const { data, error } = await supabase
  .from("jobs")
  .insert({ user_id: userId, title, company, match_score })
  .select()
  .single();

// Update
const { error } = await supabase
  .from("jobs")
  .update({
    company_research: dossier,
    company_researched_at: new Date().toISOString(), // required with the dossier
  })
  .eq("id", jobId)
  .eq("user_id", userId); // always scope to user
```

**Rules:**

- Always scope queries to `user_id` — never query without user filter
- Always handle the `error` return — never assume success
- Use `.single()` when expecting exactly one row
- After a migration, regenerate the types: `npx supabase gen types --lang typescript --remote --schema public > types/database.ts` (from Git Bash, so no BOM is added)

Filtering and paging the job list (`app/find-jobs/page.tsx`, `lib/job-list.ts`):

- Typed text goes into an `or()` filter only through `companyOrTitleContains()`. It quotes the value
  and matches with `imatch`, because PostgREST reads every `*` in a `like` or `ilike` value as a wildcard
- Order by `id` last, so a job cannot appear on two pages
- A range past the last row is a 416 error. PostgREST 14.0 sends it with a wrong `Content-Length`, so
  the `PGRST103` code never arrives. Do not branch on the code

Figures over all of a user's jobs (`lib/dashboard.ts`):

- PostgREST aggregates such as `avg()` are off by default on Supabase, so the scores are averaged in code
- One request returns at most 1,000 rows, so read in pages with `count: "exact"` until all are in

Saving search results — a listing the user already has is skipped, keeping its research:

```typescript
const { data, error } = await supabase
  .from("jobs")
  .upsert(jobRecords, { onConflict: "user_id,external_id", ignoreDuplicates: true })
  .select(); // returns only the newly saved rows
```

---

### Tables: Grants + Row Level Security

This project's defaults give `anon` and `authenticated` full access to every new table in `public` (checked 2026-12-25), so row level security is the only protection. Every table needs it, plus policies, in the same migration that creates it. Keep the `revoke` and `grant` so access is explicit:

```sql
revoke all on table public.jobs from anon;
grant select, insert, update, delete on table public.jobs to authenticated;

alter table public.jobs enable row level security;

create policy "jobs_own_rows" on public.jobs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
```

- Apply the same to `agent_runs` and `agent_logs`. `profiles` compares against `id` instead of `user_id`
- Never leave a table without row level security
- Never grant to `anon`
- A missing grant returns error `42501` (projects without the automatic defaults need the grant)

---

### Storage

The `resumes` bucket is private. Upsert needs select, insert and update policies:

```sql
create policy "resumes_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "resumes_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "resumes_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
```

```typescript
// Upload file
const { error } = await supabase.storage
  .from("resumes")
  .upload(`${userId}/resume.pdf`, fileBuffer, {
    contentType: "application/pdf",
    upsert: true, // overwrites existing file
  });

// Temporary link for viewing or downloading — expires after 1 hour
const { data } = await supabase.storage
  .from("resumes")
  .createSignedUrl(`${userId}/resume.pdf`, 3600);

const url = data?.signedUrl;
```

**Storage paths:**

- Uploaded resume: `resumes/{user_id}/resume.pdf` (bucket `resumes`, object path `{user_id}/resume.pdf`)
- Generated resume: `resumes/{user_id}/generated.pdf`. Generating never touches the upload

**Rules:**

- Always use `upsert: true` for resume uploads — overwrites the earlier file
- To see whether a file is there, use `list()`. `exists()` throws on any error it does not read as
  "not found"
- Sign links with `createResumeLink()` from `lib/resume-link.ts`
- A user's PDF goes from the browser straight to Storage: a Server Action only accepts 1MB
- Bucket, path and size limit live in `lib/resume.ts`
- A signed URL grants access by itself. Give its link `ph-no-capture` so PostHog does not record it
- Save the object path to the DB after upload — never a public or signed URL
- Never write files to disk — always upload buffer directly to storage

---

## Adzuna API

**Check first:** Check AGENTS.md for an installed Adzuna skill. If none exists — use this file and the official Adzuna API docs.

`lib/adzuna.ts` owns the request, the response validation and the mapping to our fields.
`agent/adzuna.ts` runs a search: new listings are scored together by `agent/matcher.ts`, then saved.

### Job Search

```
GET https://api.adzuna.com/v1/api/jobs/{country}/search/1
    ?app_id&app_key&what&where&category=it-jobs&results_per_page=10&content-type=application/json
```

```typescript
const { country, where, isRemote } = readLocation(location); // "London (Remote)" → gb, "London", true
const listings = await searchJobs(isRemote ? `${jobTitle} remote` : jobTitle, where, country);
```

### Response Shape

```typescript
type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  description: string; // the first few hundred characters only, often before any requirements
  redirect_url: string; // Adzuna tracking URL → redirects to actual job
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted: "0" | "1"; // "1" means salary is estimated
  contract_type?: string; // "permanent" / "contract"
  contract_time?: string; // "full_time" / "part_time"
  created: string;
  category: { tag: string; label: string };
};
```

**Rules:**

- Always include `category=it-jobs` — never search Adzuna without this filter
- Never pass `where` if location is empty — omit the parameter entirely
- `where` is a place name. "Remote" goes into `what`, never into `where`
- Countries: `us` (default), `gb`, `ca`, `au`, `in`, chosen from the location text
- Salaries are in the country's currency and are stored as ready-to-print text
- `source` is always `'search'` for Adzuna jobs — never any other value
- Save with `onConflict: "user_id,external_id"` and `ignoreDuplicates: true`; do not score a job the
  user already has
- The description is a snippet, so missing requirements must not lower a score
- Every description is cut at 500 characters, and the API has no full version. Listing pages refuse
  automated requests, and the terms tie full descriptions to a commercial licence, so never scrape
  them. The job page links to the advert instead
- The request URL holds the keys: never log it
- Terms: personal job search is allowed. Listings behind a login need a commercial licence. Listings
  are credited with a "Jobs by Adzuna" link at least 116×23px

---

## Browserbase

**Check first:** Check AGENTS.md for an installed Browserbase skill. If a Browserbase MCP server is configured — use it.

Used only by company research, through the helpers Stagehand exports (`lib/browserbase.ts`).

```typescript
const { results } = await browserbase.search({ apiKey, query, numResults: 10 }); // query: 200 chars at most
const browser = await browserbase.launch({ apiKey, projectId, api_timeout: 120 }); // seconds
await browser.close(); // releases the session
```

**Rules:**

- Always use single sessions — never parallel sessions (free plan limit)
- The session length is `api_timeout`. `timeout` is not a session setting in the types
- Free plan: 1 browser hour and 1,000 searches a month
- Do not add `maxDuration` or other timeout configuration to the API route
- `BROWSERBASE_API_KEY` is server only

---

## Stagehand

**Check first:** Check AGENTS.md for an installed Stagehand skill. The API changes between major versions, so read
https://docs.stagehand.dev and the package's types before writing a new call. These notes are for 4.5.0.

```typescript
const stagehand = await Stagehand.create({
  browser, // from browserbase.launch()
  model: { modelName: `google/${GEMINI_MODEL}`, apiKey: process.env.GEMINI_API_KEY },
  cache: false, // the cache lookup timed out, adding about 9 seconds a page
  logging: { level: "error" },
});
const page = await stagehand.browser.context.activePage();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20_000 });
const { data } = await stagehand.extract("instruction", zodSchema, { timeout: 30_000 }); // positional
await stagehand.close();
await browser.close(); // separate: the browser is not closed by stagehand.close()
```

**Rules:**

- `@browserbasehq/stagehand` stays in `serverExternalPackages` (it loads an extension zip from disk)
- Stagehand pins `zod` exactly. Keep the project's `zod` on the same version, or its schema types clash
- Do not ask `extract()` for link addresses. `z.string()` returns element ids, and `z.url()` failed on
  real pages. Read the anchors with `page.evaluate()`, as `agent/company-site.ts` does
- Stagehand calls Gemini from the cloud browser, without `store: false`: give it public pages only

---

## Company Research

`agent/company-site.ts` reads the website, `agent/research.ts` writes the dossier, and
`lib/company-website.ts` chooses the pages (no network, so it can be tested alone).

1. Search `<company> official website`. Keep results whose domain matches the company's name and is not
   a job board or social site. No match means no browser session
2. Open the home page and extract, including whether the site belongs to that company
3. Read up to three pages of the same site: about, engineering, culture, blog, product, careers
4. Close the browser, then ask Gemini (`store: false`) for the dossier from the pages, the job and the
   profile. No name or contact details are sent

**Dossier fields** (`lib/dossier.ts`): companyOverview, techStack, culture, whyThisRole, yourEdge,
gapsToAddress, smartQuestions, interviewPrep, sources.

**Rules:**

- `sources` is set by the code to the pages read, never by the model
- The model lists the candidate's skills as the company's even when told not to, so a profile skill stays
  in `techStack` only when the pages or the advert name it
- Website research never throws. Without it the dossier comes from the advert and profile, with empty
  `sources`, which is what allows "Try again"
- Never follow the Adzuna link to find the company: Adzuna refuses automated requests

---

## Google Gemini

**Check first:** Check AGENTS.md for an installed Gemini skill. Model names and parameters change often, so
read the current docs at https://aistudio.google.com/docs before writing a new call.

Chosen on 2026-12-26 instead of OpenAI (OpenAI shuts `gpt-4o` down on 2027-01-14).

`lib/gemini.ts` owns the model name (`GEMINI_MODEL`, now `gemini-3.5-flash-lite`) and the client.

### Structured JSON Response

```typescript
import { z } from "zod";
import { createGemini, GEMINI_MODEL } from "@/lib/gemini";

const interaction = await createGemini().interactions.create(
  {
    model: GEMINI_MODEL,
    system_instruction: "Rules for the task",
    input: "The data",
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: z.toJSONSchema(answerSchema),
    },
    generation_config: { max_output_tokens: 8192 },
    store: false,
  },
  { timeout_ms: 60_000 },
);

const answer = answerSchema.parse(JSON.parse(interaction.output_text ?? ""));
```

**Rules:**

- Always `store: false` — Google keeps requests by default, and ours hold personal details
- Do not send `temperature`, `top_p` or `top_k` — deprecated for Gemini 3 and later. Put the rules in
  `system_instruction` instead
- Always validate the answer with Zod. Strip the `default` entries `z.toJSONSchema` adds (see
  `agent/resume-extractor.ts`)
- A fixed-choice field cannot offer `""`. Offer a placeholder such as `not_stated`, and remove it from the
  whole answer, because the model also writes it into plain text fields
- Server only. The key is `GEMINI_API_KEY`, never `NEXT_PUBLIC_`
- On the free tier Google may use and review what is sent, so real users' data needs a billed project
- Never log the prompt or the answer
- Match threshold is always `MATCH_THRESHOLD` from `lib/utils.ts` — never hardcode 70
- A failed website read still produces a dossier. A failed synthesis saves nothing and asks the user to retry

---

## Recharts

Version 3, used only by the dashboard (`components/dashboard/`).

**Rules:**

- Charts are Client Components that take their data as props
- Size a chart with `responsive` and a height class on the chart itself. No `ResponsiveContainer`, no
  inline style
- `react-is` is a direct dependency on the same version as `react`. Without it `recharts` resolves an
  old copy that does not recognise React 19 elements
- Nothing is drawn until the browser has measured the chart, so give it a fixed height
- Share axis and grid settings through `chart-styles.ts`

---

## PostHog

**Check first:** Check AGENTS.md for an installed PostHog skill. If a PostHog MCP server is configured — use it. The skill/MCP will have the latest client and server patterns.

### Configuration

`lib/posthog-config.ts` is the only place that reads the PostHog variables. Both
`NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` (a full `https://` URL) are required. There
is no default host: a missing or malformed value turns PostHog off and never throws.

### Client Setup (Browser)

`instrumentation-client.ts` calls `posthog.init` once, before the app hydrates (no provider, no
`lib/posthog-client.ts`). It uses the `defaults` preset, so pageviews are captured automatically.
Everywhere else, import `posthog` from `posthog-js` directly:

```typescript
posthog.capture("sign_in_started", { provider });
```

### Server Setup

```typescript
// lib/posthog-server.ts
import { PostHog } from "posthog-node";

// createPostHogServer() returns null when PostHog is not configured.
// Always shut down the client. In a request handler, do it inside after() so a slow PostHog
// never delays the response
const posthog = createPostHogServer();
posthog?.capture({
  distinctId: userId,
  event: "company_researched",
  properties: { userId, jobId, company },
});
after(() => posthog?.shutdown(3000).catch(() => {})); // required — ensures event is sent
```

**Rules:**

- Always call `posthog.shutdown()` in server-side functions — events are lost without it
- `flushAt: 1` and `flushInterval: 0` always set on server client
- Event names must match exactly the list in `code-standards.md`
- Always include `userId` as a property on every server-side event
- Call `posthog.identify(userId)` after login on client side
- Call `posthog.reset()` on logout on client side

### Reading Events (dashboard charts)

`queryPostHog()` in `lib/posthog-query.ts` runs HogQL through `POST /api/projects/:id/query/`. The
project ID comes from `posthog.json`.

**Rules:**

- Server only. It needs `POSTHOG_PERSONAL_API_KEY`, a personal key with the Query Read scope. The
  public project key cannot read
- Pass values as `{name}` placeholders, never inside the query text, and filter by `distinct_id`
- Give every `SELECT` a `LIMIT`: an API query returns 100 rows by default
- PostHog runs 3 queries at once for a project, so fetch related figures in one query
- Send `refresh: "force_blocking"`, or a cached answer leaves out recent events
- PostHog advises Endpoints over `/query` for production traffic

---

## @react-pdf/renderer

**Check first:** Check AGENTS.md for an installed react-pdf skill. PDF generation APIs can differ from general training knowledge.

### Resume PDF Generation

One template for every resume: `components/resume/ResumeDocument.tsx`, which exports
`renderResumePdf()`. Gemini writes only the summary and bullets (`agent/resume-generator.ts`); every
other fact is copied from the profile.

**Rules:**

- Server-side only — never import in client components
- Always use `renderToBuffer` — not `renderToStream` or `PDFDownloadLink`
- Generated buffer uploaded directly to Supabase Storage — never written to disk
- `lineHeight` is worked out from the element's own `fontSize` (default 18 when unset), so always set
  the two together
- Turn hyphenation off with `Font.registerHyphenationCallback`. A non-breaking space can force a
  break inside a long word, which adds a hyphen anyway
- The built-in Helvetica prints Windows-1252 characters only. Others come out as garbage, so clean or
  refuse them before rendering
- The PDF cannot read the CSS tokens: the template is black only, with no hex values
- One page: the last bullets are dropped until it fits, then generation fails with a message
- Next.js already leaves this package out of the server bundle

---

## pdf-parse

**Check first:** Check AGENTS.md for an installed pdf-parse skill.

### Extract Text from Uploaded Resume

Version 2 has a class API, not the old `pdf(buffer)` function.

```typescript
import "pdf-parse/worker"; // must come before pdf-parse
import { PDFParse } from "pdf-parse";

const parser = new PDFParse({ data: bytes }); // Uint8Array
try {
  const result = await parser.getText({ pageJoiner: "" }); // no "1 of 2" markers
} finally {
  await parser.destroy();
}
```

**Rules:**

- Server-side only — never import in client components
- `pdf-parse` and `@napi-rs/canvas` stay in `serverExternalPackages` in `next.config.ts`
- Always handle parse errors — corrupt and password-protected files throw
- Under 100 characters of text means a scanned image. Return: "Could not extract text from this PDF. Please try a different file."
