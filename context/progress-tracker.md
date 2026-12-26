# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** 5 — Dashboard
**Last completed:** 17 Analytics Charts — PostHog Data
**Next:** All 17 features are built. See Before Launch.

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [x] 05 Profile Page — Full UI
- [x] 06 Profile Save Logic
- [x] 07 AI Profile Extraction from Resume
- [x] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [x] 09 Find Jobs Page — Full UI
- [x] 10 Adzuna Job Discovery
- [x] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [x] 12 Job Details Page — Full UI
- [x] 13 Company Research Agent

### Phase 5 — Dashboard

- [x] 14 Dashboard Page — Full UI
- [x] 15 Stats Bar — Real Data
- [x] 16 Recent Activity — Real Data
- [x] 17 Analytics Charts — PostHog Data

---

## Decisions Made During Build

- Design tokens are set up in `app/globals.css` (Tailwind 4.3.3, `@tailwindcss/turbopack` loader, no PostCSS config). Inter is loaded in `app/layout.tsx` as `--font-sans`.
- Added two tokens not listed in `ui-tokens.md`: `--color-logo-end` (#4A2EC5) and `--color-chart-axis` (#9CA3AF).
- A base style makes `border-border` the default border color, since Tailwind v4 defaults to the text color.
- Removed the unused dark mode block from `globals.css` — the design is light only.
- Card shadow from `ui-tokens.md` is Tailwind's `shadow-sm`; card radius is `rounded-2xl`.
- Signed-in visitors to `/login` are sent to `/dashboard` by the proxy, so the homepage links stay pointed at `/login` and the homepage stays static.
- Sign out ends the session on the current device only.
- PostHog starts in `instrumentation-client.ts`, not a root layout provider, and captures pageviews automatically.
- `identify` runs on the dashboard (sign-in finishes on the server) and sends only the user ID (since 2026-12-25).
- PostHog needs both the key and a full `https://` host; there is no default host. Analytics never throws into or delays a request.
- Feature 03 was verified against a local stand-in, not yet seen in the PostHog project (844793).
- Schema is one migration, applied to the hosted project on 2026-12-25. A trigger on `auth.users` creates each profile, and existing users were backfilled.
- Added `jobs.external_id` (unique per user, stops a repeat search saving duplicates) and `jobs.company_researched_at` (for Recent Activity).
- Completion percentage and missing fields are calculated, not stored.
- The sign-up trigger passed against a local stand-in only. Confirm with the next brand new account.
- The four product events (`job_search_started`, `job_found`, `profile_completed`, `company_researched`) are added with their features (06, 10, 13).
- There is no login design. `/login` follows `context/designs/login.png` (supplied by the user), except the sign-in half is centered vertically at their request. Its background is the `bg-glow-auth` utility. Added `--color-google-*` tokens for the Google logo.

- `/profile` follows `context/designs/profile.png` and shows the signed-in user's row. Connect LinkedIn still does nothing.
- A complete profile has all 10: full name, phone, location, current title, experience level, years of experience, a skill, a work role (company and title), education (all four parts) and a job title sought. `getCompletion` in `lib/profile.ts` is the only definition.
- Incomplete profiles can be saved. `profile_completed` fires when `is_complete` turns true.
- The resume uploads from the browser to Storage as soon as it is picked (5MB); Save Profile saves only the form.
- Added to the design: a "View current resume" link, an empty "Select..." option in each dropdown, save messages, and no banner at 100%.
- Feature 06 passed against a local stand-in, and on 2026-12-25 a real save and first upload were checked on the hosted project. Replacing a resume there is still untried.
- App pages use `AppNavbar`; `Navbar` stays for the homepage.
- The profile design has no Cover Letter Tone field and no Sign out, so neither was added. `cover_letter_tone` stays unused.
- Added `lucide-react`, and the tokens `--color-surface-neutral`, `--color-text-label` and `--color-error-medium`, `-light`, `-lightest`, `-wash`.
- Keyboard focus: a base style outlines links, buttons and checkboxes in accent; text fields use an accent ring.
- `memory.md` is git-ignored.
- Added a Connected Accounts (LinkedIn) card above Resume from a screenshot the user supplied; it is not in `profile.png`. It is visual only. Its copy promises LinkedIn apply workflows, which are out of scope.
- AI is Google Gemini (`gemini-3.5-flash-lite`), not OpenAI (the user's choice, 2026-12-26). It applies to 08, 10 and 13 too.
- Feature 07: `pdf-parse` reads the stored PDF and only its text goes to Gemini. Scanned resumes are rejected.
- Extraction fills the form only. The resume wins where it says something: tags are added to, work experience and education are replaced, the rest stays, including unsaved typing. Work authorization, salary, remote preference, preferred locations and job titles sought are filled only when the resume states them.
- Added to the design: the "Extract from Resume" button under the upload area.
- Feature 07 passed on 2026-12-26 with real Gemini calls and made-up resumes, against a local stand-in for Supabase. A real resume on the hosted project is still untried.
- A generated resume is saved as `generated.pdf`, beside the upload, so generating never replaces the user's file (the user's choice, 2026-12-26). This departs from the original spec.
- Generating needs a full name plus a work role, skill or education entry, and uses the saved profile only.
- Every generated resume uses one Classic template (one column, black, Helvetica) and one writing style: action verbs, present tense for the current job and past otherwise, no "I", dates as "Jan 2022 – Present". The user asked for consistency and a professional look.
- Salary, work authorization, job preferences and industries are not printed. Roles are listed newest first. Gemini is not sent contact details.
- The template cannot print characters outside Windows-1252 (for example Indian scripts or "Ł"): `₹` becomes INR, anything else unsupported is refused with a message.
- Feature 08 passed on 2026-12-26 with real Gemini calls and made-up profiles, against a local stand-in for Supabase. A run on the hosted project is still untried.
- `/find-jobs` follows `context/designs/find-jobs.png` with mock data (feature 09). Nothing on it works yet: search is feature 10, filter, sort and pagination are 11, and rows open nothing until 12.
- The design wins over the specs: no Source column, no "Jobs by Adzuna" credit, and score bars are green from 90, blue from 80 and orange below. `MATCH_THRESHOLD` (70) is still for the High and Low Match filter.
- Search covers the US, UK, Canada, Australia and India, read from the location text, defaulting to the US. "Remote" is searched as a keyword. Salaries print in the country's currency.
- Every new listing is saved, whatever its score. One the user already has is not saved or scored again. A "strong match" is `MATCH_THRESHOLD` or more.
- One Gemini call scores all the new listings of a search. If it fails, nothing is saved.
- Adzuna sends only the start of each advert, so a matching title and level scores in the 70s even when no skills are named. Responsibilities, requirements and benefits are left empty; the job page shows the snippet.
- A search needs a job title, plus a profile with a skill, current title or work role.
- Added to the design: the "Jobs by Adzuna" link under the list.
- Feature 10 passed on 2026-12-26 with real Adzuna and Gemini calls against a stand-in for Supabase, and its rows were replayed into Postgres with the real migration. A search on the hosted project is still untried.
- Filter, sort, text search and page live in the address (`?q=&match=&sort=&page=`); the server queries just that page. Rows still open nothing (feature 12).
- The default sort is Match Score across all jobs, as the design and build plan show. Newest lists the latest search first, best score first (the order used before feature 11).
- A search that saves new jobs switches the list to Newest with no filters, so they are not hidden below older, higher scores.
- Added to the design: "No jobs match these filters" with a Clear filters link, a spinner in the filter box while loading, and arrows instead of "Previous" and "Next" on phones.
- A page number past the end goes to page 1.
- Feature 11 passed on 2026-12-26 against Postgres and PostgREST 14 with the real migration, with real searches. Not yet tried on the hosted project.
- `/find-jobs/[id]` follows `context/designs/job-details.png` with the user's saved job (feature 12). Rows in the list open it. Another user's job, or an unknown one, shows "Job not found".
- The job details design has its own header (small logo, no icons, account icon, Sign out), so it uses `AccountNavbar`. Profile and Find Jobs keep `AppNavbar`, as their designs show. The account icon is decoration only.
- Added to the design (2026-12-26, the user reported cut-off text): under a description that ends in an ellipsis, a note that it is only the start and a "Read the full description" link to the advert.
- Research Company was visual only until feature 13.
- The design has no responsibilities, requirements or benefits sections, so none were added.
- Added to the design (2026-12-26, the user's choice): a "Jobs by Adzuna" credit under Apply Now, linking to the advert's country site.
- A job's address carries the list's filters, sort and page, so Back to Jobs returns to the same view.
- Feature 12 matched the design to within 2px at 1418px wide, against Postgres and PostgREST 14 with the real migration. Not yet tried on the hosted project.

- Feature 13 finds the company website with Browserbase Search and checks the site belongs to the company,
  replacing the spec's following of the Adzuna link, which is refused (the user's choice, 2026-12-26).
- Stagehand 4 reads the home page and up to three pages; page links are read from the page, not asked of the
  model. No sure match means no website, and the dossier says it came from the advert and profile.
- A dossier built from the website is final. Only one with no sources offers "Try again" (the user's choice).
- Stagehand calls Gemini itself with `GEMINI_API_KEY`, from the Browserbase session, without `store: false`.
  Only public website text goes that way. The profile is sent by our own call.
- A profile skill appears in Tech Stack only when the pages or the advert name it.
- `zod` is pinned to 4.6.6, the version Stagehand 4.5.0 pins.
- Feature 13 passed on 2026-12-26 with real Browserbase and Gemini calls, made-up jobs and profile, against
  Postgres and PostgREST 14 with the real migration, on a build and under `next dev`. A research took 40 to
  105 seconds with the website, about 6 without a match. Not yet tried on the hosted project.
- `/dashboard` follows `context/designs/dashboard.png` with the design's own figures as mock data
  (feature 14). The design wins over the build plan: the fourth card is "Jobs This Week" (not cover
  letters) and the first chart is "Company Research Activity" (not resume tailoring).
- Charts use `recharts` 3, with `react-is` pinned to the React version. Each has a hover tooltip and a
  table for screen readers.
- Added to the design: the incomplete profile banner (real profile data, with a "Complete your profile"
  link, hidden when the profile is complete) and a Sign out link in the bottom margin.
- Feature 14 matched the design to within about 2px at 1440px against a local stand-in for Supabase.
- The four stat cards show the user's own jobs (feature 15); the charts are still mock.
- "vs last week" (the user agreed, 2026-12-26) compares jobs found in the last 7 days with the 7 before:
  the change in their number, and in points for the match rate. The badge is left out when the earlier
  days have nothing to compare with, is red for a fall and gray for no change.
- Companies Researched counts researched jobs, as the build plan says, so two jobs at one company count
  twice. Avg. Match Rate ignores unscored jobs.
- Feature 15 passed on 2026-12-26 against Postgres and PostgREST 14 with the real migration and a
  1,000-row cap. Not yet tried on the hosted project.
- Recent Activity shows the 5 newest of finished searches and researched jobs (feature 16). A search's
  count is everything Adzuna returned, as in its banner, including jobs already saved. Running and
  failed searches are left out.
- Searches have green dots and research blue, as the build plan says, not the design's mix with purple.
  Minutes read "mins", as drawn. Added to the design: an empty state with a "Find jobs" link and a
  load error message.
- Feature 16 passed on 2026-12-26 against Postgres and PostgREST 14 with the real migration. Not yet
  tried on the hosted project.
- The three charts read PostHog events (feature 17, the user's choice over the database, 2026-12-26).
  One HogQL query serves all three, because PostHog runs only three queries at once for a project.
- Jobs found counts `job_found` events over the last 30 days. Research counts researched jobs per day
  over the last 7. Match scores cover all time, a boundary score goes in the higher range, and scores
  under 50 are not shown, as the design has no range for them. Days are in UTC.
- The charts can differ from the stat cards, which read the database: a job whose event never reached
  PostHog is missing from them.
- Each chart streams in on its own. Added to the design: loading, empty and load error messages.
- Feature 17 passed on 2026-12-26 against a local stand-in for Supabase and PostHog. **No real query
  has run**: it needs `POSTHOG_PERSONAL_API_KEY`, and no event is confirmed to reach project 844793.

---

## Before Launch

- Add a tracking consent notice and build `/privacy` and `/terms`.
- Get a commercial licence from Adzuna: its terms require one to show listings behind a login. Full descriptions need that licence too. The terms (read 2026-12-26) ask for the "Adzuna" credit on each advert: the job page has one, the list has one under all its rows. They also require live listings to be refreshed and closed jobs removed, which the app does not do.
- Put the Gemini key on a billed project before real users: the free tier lets Google use and review resumes.
- Limit how often one user can call the AI routes. `/api/resume/extract`, `/api/resume/generate`, `/api/agent/find` and `/api/agent/research` have no limit.
- Move off Browserbase's free plan: 1 browser hour a month is shared by all users.
- Give the resume template a font that covers more scripts if users need names outside Windows-1252.
- Upload source maps to PostHog, or error stack traces stay minified.
- Review homepage copy, images and the placeholder testimonial (see Notes).
- Confirm in PostHog project 844793 that events arrive.
- Move the dashboard query to a PostHog Endpoint before many users: PostHog advises against `/query`
  in production, and its limits are shared by the whole project.

---

## Notes

- Homepage follows `context/designs/landing-page.png`. Added homepage color tokens plus the `bg-glow` and `bg-hatch` utilities in `app/globals.css`.
- Inter is loaded with the `opsz` axis so large headings match the design.
- `next.config.ts` allows image quality 90 for the product screenshots.
- Sign out is at the foot of the dashboard and in the job details header. Profile and Find Jobs have
  none.
- `/privacy` and `/terms` are linked but not built yet.
- The design's copy and images mention pasting a job link, resume tailoring, cover letters and LinkedIn sources, which are out of scope. The testimonial is placeholder content. Review before launch.
