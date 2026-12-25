# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** 2 — Profile Page
**Last completed:** 04 Database Schema
**Next:** 05 Profile Page — Full UI

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [ ] 05 Profile Page — Full UI
- [ ] 06 Profile Save Logic
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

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
- `identify` runs on the dashboard (sign-in finishes on the server) and sends email and name as person properties.
- PostHog needs both the key and a full `https://` host; there is no default host. Analytics never throws into or delays a request.
- Feature 03 was verified against a local stand-in, not yet seen in the PostHog project (844793).
- Schema is one migration, applied to the hosted project on 2026-12-25. A trigger on `auth.users` creates each profile, and existing users were backfilled.
- Added `jobs.external_id` (unique per user, stops a repeat search saving duplicates) and `jobs.company_researched_at` (for Recent Activity).
- Completion percentage and missing fields are calculated, not stored.
- The sign-up trigger passed against a local stand-in only. Confirm with the next brand new account.
- The four product events (`job_search_started`, `job_found`, `profile_completed`, `company_researched`) are added with their features (06, 10, 13).
- There is no login design. `/login` follows `context/designs/login.png` (supplied by the user), except the sign-in half is centered vertically at their request. Its background is the `bg-glow-auth` utility. Added `--color-google-*` tokens for the Google logo.

---

## Notes

- Homepage follows `context/designs/landing-page.png`. Added homepage color tokens plus the `bg-glow` and `bg-hatch` utilities in `app/globals.css`.
- Inter is loaded with the `opsz` axis so large headings match the design.
- `next.config.ts` allows image quality 90 for the product screenshots.
- `/dashboard` is a placeholder (email and Sign out) until feature 14. Move Sign out into the navbar when the first app page is built (05).
- `/find-jobs`, `/profile`, `/privacy` and `/terms` are linked but not built yet.
- The design's copy and images mention pasting a job link, resume tailoring, cover letters and LinkedIn sources, which are out of scope. The testimonial is placeholder content. Review before launch.
