<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.png">
  <img src="public/logo.png" alt="JobPilot" width="186">
</picture>

### An AI job-hunting assistant, planned first and then built with Claude Code

Fill in your profile once. JobPilot finds jobs, scores each one against your skills,
and researches the company before you apply.

**Live app: [job-pilot-woad-pi.vercel.app](https://job-pilot-woad-pi.vercel.app)**

![Built with Claude Code](https://img.shields.io/badge/Built%20with-Claude%20Code-D97757)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%C2%B7%20DB%20%C2%B7%20Storage-3FCF8E?logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?logo=googlegemini&logoColor=white)

[How we built it](#how-we-built-it-planning-first-then-claude-code) ·
[Features](#what-it-does) ·
[Screenshots](#screenshots) ·
[Setup](#getting-started) ·
[Status](#status-and-known-limits)

</div>

![JobPilot dashboard](docs/readme/screenshots/dashboard.png)

---

## How we built it: planning first, then Claude Code

We built JobPilot with [Claude Code](https://claude.com/claude-code). What made that work was
**the planning around it**. Before the first feature, the repository already described what to build,
how it should look, which rules could not be broken and in what order to do the work. Claude Code
read all of that before writing anything.

![Workflow: plan the files, think first, build the UI, wire the logic, verify, record it, ship](docs/readme/workflow.svg)

Steps 2 to 7 repeat for each feature, with `/architect` kept for the complex ones.

### 1. Nine context files, set up from the start

[`AGENTS.md`](AGENTS.md) makes the agent read these, in this order, before any implementation:

| # | File | What it settles |
| --- | --- | --- |
| 1 | [`project-overview.md`](context/project-overview.md) | The product, user flows, and what is **out** of scope |
| 2 | [`architecture.md`](context/architecture.md) | Stack, folder boundaries, data flow, database schema, invariants |
| 3 | [`ui-tokens.md`](context/ui-tokens.md) | Colours, type, radius and shadow tokens |
| 4 | [`ui-rules.md`](context/ui-rules.md) | Layout and component rules |
| 5 | [`ui-registry.md`](context/ui-registry.md) | The classes of every component built so far |
| 6 | [`code-standards.md`](context/code-standards.md) | TypeScript, Next.js and error-handling conventions |
| 7 | [`library-docs.md`](context/library-docs.md) | Project-specific usage of each third-party library |
| 8 | [`build-plan.md`](context/build-plan.md) | 17 features in 5 phases, each with its UI and logic |
| 9 | [`progress-tracker.md`](context/progress-tracker.md) | What is done, what was decided and why |

Some of these are **living documents**: the progress tracker and UI registry are updated after each
feature, so a new session starts from what was actually built, not from memory.

### 2. Design templates before code

Every main screen had an image template in [`context/designs/`](context/designs/), and the
instruction was to build what it shows. Screenshots were compared with the templates at the same
width, in places down to a couple of pixels.

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="context/designs/landing-page.png"><img src="docs/readme/designs/landing-page.jpg" alt="Landing page template" width="260"></a><br><sub>Landing page</sub></td>
    <td align="center" valign="top" width="33%"><a href="context/designs/login.png"><img src="docs/readme/designs/login.jpg" alt="Login template" width="260"></a><br><sub>Login</sub></td>
    <td align="center" valign="top" width="33%"><a href="context/designs/dashboard.png"><img src="docs/readme/designs/dashboard.png" alt="Dashboard template" width="260"></a><br><sub>Dashboard</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="context/designs/find-jobs.png"><img src="docs/readme/designs/find-jobs.png" alt="Find Jobs template" width="260"></a><br><sub>Find Jobs</sub></td>
    <td align="center" valign="top"><a href="context/designs/job-details.png"><img src="docs/readme/designs/job-details.png" alt="Job details template" width="260"></a><br><sub>Job details</sub></td>
    <td align="center" valign="top"><a href="context/designs/profile.png"><img src="docs/readme/designs/profile.png" alt="Profile template" width="260"></a><br><sub>Profile</sub></td>
  </tr>
</table>

### 3. UI first, logic second

The build plan's core principle: build a page with mock data, check it by eye, and only then connect
it. Every feature had to be visible and testable before the next one started. There are no invisible
backend-only phases.

### 4. Skills that helped us

Skills are reusable instructions that Claude Code loads for a particular kind of job. These shaped
the workflow:

| Skill | How it helped |
| --- | --- |
| `/architect` | Think a complex feature through and surface decisions before writing code |
| `/imprint` | Capture each new component's patterns in the UI registry, to stop design drift |
| `/review` | Check a finished feature against the plan, the architecture and the design tokens |
| `/recover` | Diagnose a failure instead of prompting again and again |
| `/remember` | Carry a multi-session feature over to the next session |
| Supabase skills | Auth, migrations and row level security |
| `/dev-pr` | Our own [command](.claude/commands/dev-pr.md): commit to `dev`, open a pull request, merge only if there are no conflicts |

`/architect`, `/imprint`, `/review`, `/recover` and `/remember` come from
[JavaScript Mastery's agent skills](https://github.com/jsmastery-pro/jsm-agent-skill). The versions
in use are pinned in [`skills-lock.json`](skills-lock.json).

### 5. Guardrails and working memory

- **Rules that never change:** no hardcoded colours, read the library notes before using a library,
  and stop to run `/recover` if one corrective prompt does not fix a problem.
- **[`CLAUDE.md`](CLAUDE.md)** records what was learned along the way: preferences, traps and how to
  test things, so the same mistake is not paid for twice.
- **The plan was allowed to change, in writing.** InsForge was replaced with Supabase, Gemini was
  chosen over OpenAI, and where a design and a spec disagreed, the decision was recorded in the
  progress tracker.
- **Small, reviewable steps:** work goes to `dev` and reaches `main` through a pull request.

---

## What it does

- **Sign in** with Google or GitHub.
- **Profile** with completion tracking, plus PDF resume upload.
- **Extract from resume:** Gemini reads the PDF and fills in the profile form for you to review.
- **Generate a resume:** a clean one-page PDF from your saved profile.
- **Find jobs** through the Adzuna API, each scored 0 to 100 against your profile, with matched and
  missing skills and a reason.
- **Filter, sort and search** the saved jobs, with pagination.
- **Research a company:** Browserbase and Stagehand read its website, and Gemini turns that, the
  advert and your profile into a dossier with talking points, gaps to address and interview prep.
- **Dashboard** with stats, recent activity and PostHog-powered charts.

JobPilot does not apply for you. It does the preparation, and you decide where to apply.

## Screenshots

Taken from the running app with made-up demo data. The person, companies, jobs and AI text shown
are all invented.

### Landing page

![Landing page](docs/readme/screenshots/home.jpg)

### Sign in

![Sign in](docs/readme/screenshots/login.jpg)

### Find jobs

![Find jobs with match scores](docs/readme/screenshots/find-jobs.png)

### Job details and company research

<p align="center">
  <img src="docs/readme/screenshots/job-details.png" alt="Job details with match reasoning and company dossier" width="720">
</p>

### Profile and resume

![Profile page](docs/readme/screenshots/profile.png)

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, lucide-react, Recharts |
| Backend | Supabase: Auth, Postgres with row level security, private Storage |
| AI | Google Gemini |
| Job data | Adzuna API |
| Company research | Browserbase and Stagehand |
| Resume PDF | `pdf-parse` to read, `@react-pdf/renderer` to write |
| Analytics | PostHog: events, errors, logs and dashboard queries |

## Getting started

You need Node.js 22 or newer and accounts for Supabase, Google AI Studio (Gemini), Adzuna,
Browserbase and PostHog.

**1. Install**

```bash
git clone https://github.com/hemantsaini30/job-pilot.git
cd job-pilot
npm install
```

**2. Add your keys** to a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

GEMINI_API_KEY=
ADZUNA_APP_ID=
ADZUNA_APP_KEY=
BROWSERBASE_API_KEY=
BROWSERBASE_PROJECT_ID=

NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
# Only needed for the dashboard charts
POSTHOG_PERSONAL_API_KEY=
```

For the charts, also put your own PostHog project ID in [`posthog.json`](posthog.json).

**3. Set up Supabase**

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push --remote --yes
```

Then, in the Supabase dashboard, turn on the Google and GitHub providers and add
`http://localhost:3000/callback` to the redirect URLs.

**4. Run**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Checks**

```bash
npx tsc --noEmit
npx eslint app components lib actions agent proxy.ts
npm run build
```

## Project structure

```
app/          Pages and API routes
agent/        Job discovery, matching, resume and company research logic
actions/      Server Actions
components/   UI, grouped by page
lib/          Third-party clients and shared utilities
supabase/     Database migrations and auth settings
context/      The nine planning files and the design templates
.claude/      Skills and commands for Claude Code
```

## Status and known limits

All 17 planned features are built, and the app is deployed on Vercel at
[job-pilot-woad-pi.vercel.app](https://job-pilot-woad-pi.vercel.app). It is **not ready for real users
yet**:

- Several features were verified against local stand-ins and have not been tried on a hosted
  project. The dashboard charts have not run a real PostHog query.
- There is no automated test suite.
- AI and research routes have no rate limits.
- The privacy and terms pages and a tracking consent notice are still to be built.
- Listing Adzuna jobs behind a login needs a commercial licence from Adzuna.
- Some homepage copy and images describe features that are not built (such as resume tailoring and
  cover letters), the testimonial is a placeholder, and "Connect LinkedIn" does nothing yet.

The full list is under "Before Launch" in the [progress tracker](context/progress-tracker.md).
