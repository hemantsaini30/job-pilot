# Architecture

## Stack

| Layer                          | Tool                     | Purpose                                          |
| ------------------------------ | ------------------------ | ------------------------------------------------ |
| Framework                      | Next.js 16 (App Router)  | Full stack framework                             |
| Auth + DB + Storage + Realtime | Supabase                 | Entire backend                                   |
| Cloud browser                  | Browserbase              | Company research — browsing company public pages |
| AI browser control             | Stagehand                | Company page interaction and content extraction  |
| Job Discovery                  | Adzuna API               | Job search and discovery                         |
| AI model                       | Google Gemini            | Matching, research synthesis, extraction         |
| Analytics                      | PostHog                  | Event tracking and dashboard charts              |
| PDF generation                 | @react-pdf/renderer      | Resume PDF rendering                             |
| Styling                        | Tailwind CSS + shadcn/ui | UI components and styling                        |
| Language                       | TypeScript strict        | Throughout                                       |

---

## Folder Structure

```
/
├── AGENTS.md
├── proxy.ts                               → Session refresh + protected routes
├── instrumentation-client.ts              → PostHog browser init
├── instrumentation.ts                     → Server errors to PostHog
├── context/
│   ├── project-overview.md
│   ├── architecture.md
│   ├── ui-tokens.md
│   ├── ui-rules.md
│   ├── ui-registry.md
│   ├── code-standards.md
│   ├── library-docs.md
│   ├── build-plan.md
│   └── progress-tracker.md
├── app/
│   ├── layout.tsx                          → Root layout
│   ├── global-error.tsx                    → Root error page, reports to PostHog
│   ├── page.tsx                            → Homepage
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx                   → Login page
│   │   └── callback/
│   │       └── route.ts                   → OAuth callback handler
│   ├── dashboard/
│   │   └── page.tsx                       → Main dashboard
│   ├── profile/
│   │   └── page.tsx                       → Profile form + resume management
│   ├── find-jobs/
│   │   ├── page.tsx                       → Find Jobs page — search controls + jobs list
│   │   └── [id]/
│   │       ├── page.tsx                   → Individual job details page
│   │       └── not-found.tsx              → Unknown job, or another user's
│   └── api/
│       ├── agent/
│       │   ├── find/route.ts              → Trigger Adzuna job discovery
│       │   └── research/route.ts          → Trigger company research agent
│       ├── resume/
│       │   ├── generate/route.ts          → Generate a resume PDF from the saved profile
│       │   └── extract/route.ts           → Extract profile data from uploaded resume PDF
├── agent/
│   ├── adzuna.ts                          → Adzuna API job discovery + Gemini scoring
│   ├── research.ts                        → Company research — Browserbase + Stagehand + Gemini
│   ├── matcher.ts                         → Gemini job matching logic
│   ├── extractor.ts                       → Gemini job description extraction + structuring
│   ├── resume-extractor.ts                → Resume PDF text → Gemini → profile fields
│   ├── resume-generator.ts                → Saved profile → Gemini → resume summary and bullets
│   ├── log-failure.ts                     → Records agent failures in agent_logs
│   └── types.ts                           → Agent-specific TypeScript types
├── actions/
│   ├── auth.ts                            → Sign out
│   ├── profile.ts                         → Profile save + update
│   └── jobs.ts                            → Job status updates
├── components/
│   ├── ui/                                → shadcn/ui components only
│   ├── analytics/
│   │   ├── PostHogIdentify.tsx
│   │   ├── TrackedLink.tsx
│   │   └── SignInFailedEvent.tsx
│   ├── auth/
│   │   ├── LoginIntro.tsx
│   │   ├── OAuthButtons.tsx
│   │   ├── SignInError.tsx
│   │   └── SignOutButton.tsx
│   ├── layout/
│   │   ├── Navbar.tsx                 → Homepage navbar
│   │   ├── AppNavbar.tsx              → Navbar on app pages
│   │   ├── AppNavLinks.tsx
│   │   ├── AccountNavbar.tsx          → Header on the job details page
│   │   └── Footer.tsx
│   ├── homepage/
│   │   ├── Hero.tsx
│   │   ├── HowItWorks.tsx
│   │   └── Features.tsx
│   ├── dashboard/
│   │   ├── StatsBar.tsx
│   │   ├── RecentActivity.tsx
│   │   └── AnalyticsCharts.tsx
│   ├── resume/
│   │   └── ResumeDocument.tsx              → The resume PDF template (server only)
│   ├── profile/
│   │   ├── ProfileEditor.tsx               → Connects the resume card to the form
│   │   ├── ProfileForm.tsx
│   │   ├── ExtractResumeButton.tsx
│   │   ├── GenerateResumeButton.tsx
│   │   ├── ResumeUpload.tsx
│   │   ├── ResumePreview.tsx
│   │   ├── ConnectedAccounts.tsx
│   │   ├── CompletionIndicator.tsx
│   │   └── ...                        → Form section, field and tag input components
│   ├── find-jobs/
│   │   ├── SearchControls.tsx
│   │   ├── AdzunaCredit.tsx
│   │   ├── JobsTable.tsx
│   │   ├── JobFilters.tsx
│   │   └── JobsPagination.tsx
│   └── job-details/
│       ├── BackToJobs.tsx
│       ├── JobInfo.tsx
│       ├── MatchScore.tsx
│       ├── JobDescription.tsx
│       ├── CompanyResearch.tsx
│       └── JobActions.tsx
├── lib/
│   ├── supabase-client.ts                 → Supabase browser client instance
│   ├── supabase-server.ts                 → Supabase server client
│   ├── supabase-proxy.ts                  → Session refresh used by proxy.ts
│   ├── browserbase.ts                     → Browserbase session creation + management
│   ├── stagehand.ts                       → Stagehand initialisation with Browserbase session
│   ├── adzuna.ts                          → Adzuna API client
│   ├── job-list.ts                        → Find Jobs filters, sort and page, to and from the address
│   ├── gemini.ts                          → Gemini client and model name
│   ├── posthog-config.ts                  → Reads and validates the PostHog settings
│   ├── posthog-logger.ts                  → PostHog Logs
│   ├── posthog-server.ts                  → PostHog server client
│   ├── profile.ts                         → Profile validation, row mapping, completion
│   ├── profile-form.ts                    → Reading the form and merging a resume into it
│   ├── resume.ts                          → Resume bucket, paths and size limit
│   ├── resume-link.ts                     → Signed links to the stored resumes
│   ├── resume-storage.ts                  → Browser upload of the resume PDF
│   └── utils.ts                           → Shared utility functions
├── supabase/
│   └── migrations/                        → Database schema, one SQL file per change
└── types/
    ├── database.ts                        → Generated from the hosted schema, never edited by hand
    └── index.ts                           → Global TypeScript types
```

---

## System Boundaries

| Folder        | Owns                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| `app/`        | Pages and API routes only. No business logic.                                                          |
| `agent/`      | All agent logic. Adzuna discovery, company research, matching, extraction. Nothing here touches React. |
| `actions/`    | Server Actions for UI-triggered mutations only. Profile save, profile update.                          |
| `components/` | UI only. No data fetching logic. No direct DB calls.                                                   |
| `lib/`        | Third party client initialisation and shared utilities only.                                           |
| `types/`      | TypeScript types shared across the project.                                                            |

---

## Data Flow

### UI Mutations (Server Actions)

```
User interaction in component
        ↓
Server Action in actions/
        ↓
Supabase DB write
        ↓
Revalidate or redirect
```

### Browsing the Job List

```
User filters, sorts or changes page
        ↓
The address changes (?q=&match=&sort=&page=)
        ↓
app/find-jobs/page.tsx queries that page of jobs from Supabase
        ↓
A job's address keeps the same parameters, for Back to Jobs
```

### Agent Operations (API Routes)

```
User clicks Find Jobs
        ↓
API route in app/api/agent/find
        ↓
Calls agent/adzuna.ts
        ↓
Adzuna API returns job listings
        ↓
Gemini scores each job against user profile
        ↓
Agent writes results to Supabase DB
        ↓
Page data revalidated
```

### Company Research (API Routes)

```
User clicks Research Company on job details page
        ↓
API route in app/api/agent/research
        ↓
Calls agent/research.ts
        ↓
Single Browserbase session opens with Stagehand
        ↓
Navigates to company homepage + sub pages
        ↓
Gemini synthesizes dossier from extracted content
        ↓
Dossier saved to jobs.company_research
        ↓
Page data revalidated
```

### Resume Operations (API Routes)

Uploading — the file skips the server, because a Server Action only accepts 1MB:

```
User picks or drops a PDF
        ↓
lib/resume-storage.ts uploads it from the browser to the resumes bucket
(the bucket enforces PDF, 5MB and the user's own folder)
        ↓
saveResumePath() in actions/profile.ts checks the file exists
        ↓
resume_pdf_path saved to profiles table
```

Extracting — nothing is saved until the user clicks Save Profile:

```
User clicks Extract from Resume
        ↓
POST app/api/resume/extract (no body; reads only the user's own stored PDF)
        ↓
agent/resume-extractor.ts: pdf-parse gets the text, Gemini returns profile fields
        ↓
ProfileEditor merges them into the form on screen
```

Generating:

```
User clicks Generate Resume from Profile
        ↓
POST app/api/resume/generate (no body; reads only the user's own saved profile)
        ↓
agent/resume-generator.ts: Gemini returns the summary and bullets
        ↓
components/resume/ResumeDocument.tsx renders one A4 page
        ↓
Uploaded to resumes/{user_id}/generated.pdf; the profile row is not changed
        ↓
The page shows a signed link to it
```

---

## Supabase Database Schema

Defined in `supabase/migrations/`. Every table has row level security limiting rows to their owner.
Fixed-choice text columns and `match_score` have check constraints, so other values are rejected. A
profile row is created by a trigger when a user signs up. Completion percentage and missing fields are
not stored; calculate them from the row.

### `profiles`

| Column              | Type        | Notes                                        |
| ------------------- | ----------- | -------------------------------------------- |
| id                  | uuid        | References auth.users                        |
| full_name           | text        |                                              |
| email               | text        | Pre-filled from auth                         |
| phone               | text        |                                              |
| location            | text        | City, country                                |
| current_title       | text        | Most recent job title                        |
| experience_level    | text        | junior / mid / senior / lead                 |
| years_experience    | integer     |                                              |
| skills              | text[]      | Array of skill tags                          |
| industries          | text[]      | Industries worked in                         |
| work_experience     | jsonb       | Array of up to 3 roles                       |
| education           | jsonb       | One object: degree, field, institution, year |
| job_titles_seeking  | text[]      | Roles they want                              |
| remote_preference   | text        | remote / onsite / hybrid / any               |
| preferred_locations | text[]      | Optional preferred locations                 |
| salary_expectation  | text        | Optional                                     |
| cover_letter_tone   | text        | formal / casual / enthusiastic               |
| linkedin_url        | text        |                                              |
| portfolio_url       | text        |                                              |
| work_authorization  | text        | citizen / permanent_resident / visa_required |
| resume_pdf_path     | text        | Storage object path of current resume        |
| is_complete         | boolean     | True when all required fields filled         |
| created_at          | timestamptz |                                              |
| updated_at          | timestamptz |                                              |

### `agent_runs`

| Column             | Type        | Notes                        |
| ------------------ | ----------- | ---------------------------- |
| id                 | uuid        |                              |
| user_id            | uuid        | References profiles          |
| status             | text        | running / completed / failed |
| job_title_searched | text        |                              |
| location_searched  | text        |                              |
| jobs_found         | integer     | Total jobs discovered        |
| started_at         | timestamptz |                              |
| completed_at       | timestamptz |                              |

### `jobs`

| Column             | Type        | Notes                                          |
| ------------------ | ----------- | ---------------------------------------------- |
| id                 | uuid        |                                                |
| run_id             | uuid        | References agent_runs — null if from URL input |
| user_id            | uuid        | References profiles                            |
| source             | text        | search / url                                   |
| external_id        | text        | Adzuna job id — unique per user                |
| source_url         | text        | Original job listing URL                       |
| external_apply_url | text        | Direct company apply URL                       |
| title              | text        |                                                |
| company            | text        |                                                |
| location           | text        |                                                |
| salary             | text        | If available                                   |
| job_type           | text        | fulltime / parttime / contract, or null        |
| about_role         | text        | 2-3 sentence summary                           |
| responsibilities   | text[]      | Bullet points                                  |
| requirements       | text[]      | Bullet points                                  |
| nice_to_have       | text[]      | Optional                                       |
| benefits           | text[]      | Optional                                       |
| about_company      | text        | Brief company description                      |
| match_score        | integer     | 0-100 scored against main profile              |
| match_reason       | text        | Gemini explanation                             |
| matched_skills     | text[]      | Skills user has that match                     |
| missing_skills     | text[]      | Skills user lacks                              |
| company_research   | jsonb       | Company dossier from research agent            |
| company_researched_at | timestamptz | Set together with company_research          |
| found_at           | timestamptz |                                                |

### `agent_logs`

| Column     | Type        | Notes                            |
| ---------- | ----------- | -------------------------------- |
| id         | uuid        |                                  |
| run_id     | uuid        | References agent_runs            |
| user_id    | uuid        | References profiles              |
| message    | text        | Human readable log entry         |
| level      | text        | info / success / warning / error |
| job_id     | uuid        | Optional — related job           |
| created_at | timestamptz |                                  |

---

## Supabase Storage

| Bucket  | Path                         | Contents                  |
| ------- | ---------------------------- | ------------------------- |
| resumes | resumes/{user_id}/resume.pdf    | The resume the user uploaded    |
| resumes | resumes/{user_id}/generated.pdf | The last resume generated       |

Private bucket. Authenticated users only, own files only. Files are opened through signed URLs.

---

## Authentication

- Provider: Supabase Auth
- Methods: Google OAuth, GitHub OAuth
- Protected routes: /dashboard, /profile, /find-jobs, /find-jobs/[id]
- Public routes: /, /login, /callback
- proxy.ts refreshes the session and checks it on every protected route
- On login → redirect to /dashboard

---

## Supabase Client Pattern

Two separate Supabase clients — never mix them:

| File                   | Export                 | Used in                                       |
| ---------------------- | ---------------------- | --------------------------------------------- |
| lib/supabase-client.ts | `supabase`             | Client Components, browser-side auth state    |
| lib/supabase-server.ts | `createSupabaseServer` | Server Components, API routes, Server Actions, agent code |

The code for both, and for `proxy.ts`, is in the Supabase section of library-docs.md.

---

## Browserbase Session Pattern

```typescript
// Company research session — single session, sequential page visits
const session = await bb.sessions.create({
  projectId: process.env.BROWSERBASE_PROJECT_ID!,
  timeout: 120, // 2 minute session — visits 3-4 pages max
});
```

---

## Job Discovery Pattern

**Adzuna API — job search**

```typescript
const response = await fetch(
  `https://api.adzuna.com/v1/api/jobs/us/search/1?` +
    `app_id=${process.env.ADZUNA_APP_ID}&` +
    `app_key=${process.env.ADZUNA_APP_KEY}&` +
    `what=${encodeURIComponent(jobTitle)}&` +
    `where=${encodeURIComponent(location)}&` +
    `category=it-jobs&` +
    `results_per_page=10&` +
    `content-type=application/json`,
);
const data = await response.json();
// data.results — array of job listings
// Each job: title, company.display_name, location.display_name,
//           salary_min, salary_max, description, redirect_url, created
```

---

## Company Research Pattern

```typescript
// Single session — visits company homepage and sub pages sequentially
const stagehand = new Stagehand({
  env: "BROWSERBASE",
  apiKey: process.env.BROWSERBASE_API_KEY!,
  projectId: process.env.BROWSERBASE_PROJECT_ID!,
  browserbaseSessionID: session.id,
  // Model settings: see the Stagehand section of library-docs.md
  modelName: `google/${GEMINI_MODEL}`,
  modelClientOptions: { apiKey: process.env.GEMINI_API_KEY! },
});

await stagehand.init();
const page = stagehand.page;

// Clean company name and construct homepage URL
const cleanName = companyName
  .replace(/\s*(Inc\.?|LLC|Ltd\.?|Corp\.?|Co\.?).*$/i, "")
  .trim()
  .toLowerCase()
  .replace(/\s+/g, "");

const homepageUrl = `https://www.${cleanName}.com`;

// Navigate and extract — graceful fallback if page not found
try {
  await page.goto(homepageUrl);
  await page.waitForLoadState("networkidle");
  const content = await stagehand.extract({ instruction: "..." });
} catch (error) {
  // Log and continue — Gemini will synthesize from what was found
  await logAgentError(jobId, error);
}

// Always close session when done
await stagehand.close();
```

---

## Invariants

Rules the AI agent must never violate:

- API routes contain no UI logic. Components contain no DB logic.
- Agent code in `/agent` never imports from `/components` or `/actions`.
- Server Actions never call agent functions. Agent functions are only called from API routes.
- All Supabase server-side writes use `createSupabaseServer()` — never the browser client.
- No hardcoded hex values or raw Tailwind color classes in components — use CSS variables from ui-tokens.md.
- Every Stagehand action is wrapped in try/catch. Failures are logged to agent_logs, never thrown to crash the run.
- Company research always returns a dossier — even if browser research fails, Gemini synthesizes from company name and job description alone. Never return empty.
- Browserbase sessions are always closed with stagehand.close() when done — never leave sessions open.
- Always scope Supabase queries to the current user_id — never query without a user filter.
- Adzuna API always includes category=it-jobs — never search without this filter.
- jobs.source is always 'search' or 'url' — never any other value.
