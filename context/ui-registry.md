# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Layout

| Component | File | Key classes |
| --- | --- | --- |
| Navbar (homepage only) | `components/layout/Navbar.tsx` | `border-b border-border-light bg-surface`; `px-4 md:px-8 lg:px-12`; inner `h-[81px] max-w-[1280px]`; links `text-base text-text-darker hover:text-accent`; button `rounded-md bg-text-slate px-5 py-[11px] text-sm font-medium text-accent-foreground` |
| AppNavbar + AppNavLinks (app pages) | `components/layout/AppNavbar.tsx` | `h-16 border-b border-border bg-surface px-4 md:px-6`, full width; link `border-b-2 px-4 gap-2 text-sm font-medium`, icon `size-4`; active `border-accent text-accent`; inactive `text-text-label hover:text-accent`, icon `text-text-muted`; labels hidden below `sm` |
| Footer | `components/layout/Footer.tsx` | `min-h-[136px] bg-surface md:pr-14 md:pl-9`; links `text-base text-text-darker` |
| Logo | `components/layout/Logo.tsx` | `public/logo.png` at 124×42, 148×50 with `size="large"` (login) or 83×28 with `size="small"` (`AccountNavbar`), links to `/` |

### Homepage

| Component | File | Key classes |
| --- | --- | --- |
| Hero | `components/homepage/Hero.tsx` | `bg-glow py-16`; h1 `md:text-[64px] md:leading-[70px] font-bold tracking-[-0.02em]` with `from-headline-start to-text-slate` text gradient; body `text-lg leading-[30px] text-text-slate-medium` |
| CtaButtons | `components/homepage/CtaButtons.tsx` | `h-12 rounded-md px-6 text-lg font-medium`; primary `bg-linear-to-b from-button-dark-start to-button-dark-end`; secondary `border-border-muted` |
| FeatureList | `components/homepage/FeatureList.tsx` | h2 `md:text-[46px] md:leading-[52px] font-semibold text-text-slate`; row `min-h-[155px] border-t border-border-light`; h3 `text-xl font-semibold text-text-darker`; dashed left gutter `md:w-12`; 1px highlight bar |
| HowItWorks | `components/homepage/HowItWorks.tsx` | `lg:grid-cols-2`, text left, image on `bg-background` right |
| Features | `components/homepage/Features.tsx` | `lg:grid-cols-2`, image left, text right |
| Testimonial | `components/homepage/Testimonial.tsx` | label `text-sm uppercase text-accent-dark`; quote `md:text-[30px] md:leading-[44px] font-medium text-text-darker` |
| CallToAction | `components/homepage/CallToAction.tsx` | `bg-glow py-20`; h2 `md:text-[56px] md:leading-[58px] font-semibold` |
| SectionSpacer | `components/homepage/SectionSpacer.tsx` | decorative band, usually `bg-hatch h-[78px]` |

### Standard card (use this on app pages)

Files: `components/dashboard/`, the load error card in `app/profile/page.tsx`
Last updated: 2026-12-26

| Property | Class |
| --- | --- |
| Background | `bg-surface` |
| Border | `border border-border` |
| Border radius | `rounded-2xl` |
| Text — primary | `text-base font-semibold text-text-primary` (heading) |
| Text — secondary | `text-sm text-text-secondary`; loading `text-text-muted` |
| Spacing | `p-6 gap-6` |
| Hover state | none |
| Shadow | `shadow-sm` |
| Accent usage | none |

**Pattern notes:**
Matches `ui-tokens.md`. The login card below is different on purpose; do not copy it onto app pages.

### Dashboard

Files: `app/dashboard/page.tsx`, `components/dashboard/`
Last updated: 2026-12-26

`main` is `px-4 md:px-8 lg:pl-[49px] lg:pr-[55px] pt-8 pb-3.5` with `[font-optical-sizing:none]`, around
a `max-w-[1336px]` column with `gap-[25px]`; cards in a row are `gap-6`. All figures are real (`lib/dashboard.ts`). Rows: 4 stats (2 from `sm`,
4 from `lg`), activity and research chart (`lg:grid-cols-2`), jobs chart and score chart
(`xl:grid-cols-3`, jobs spanning 2). Components take their data as props. Each chart is an
`AnalyticsChart`, which streams it in under its own `Suspense`.

| Element | Class |
| --- | --- |
| Stat card (`StatsBar`) | standard card, `px-6 pt-6 pb-[22px]`; label `text-sm font-medium text-text-secondary`; value `text-[30px] leading-9 font-semibold`; note `text-xs text-text-muted` |
| Trend badge | `rounded-sm px-2 py-0.5 text-xs font-medium`; rise `bg-success-lightest text-success-darker`, fall `bg-error-lightest text-error-medium`, no change `bg-surface-secondary text-text-secondary` |
| Stat without a figure | value "—", note says why ("No scored jobs yet", "Could not load") |
| Activity (`RecentActivity`) | heading row `border-b border-border px-6 py-5`; list `space-y-6`; rail `w-0.5 bg-border` (not under the last); dot `size-4` ring with `size-2` center, `success` for a search and `info` for research; card `min-w-0`; empty or failed `px-6 py-10 text-center text-sm text-text-muted`, the empty one with a `font-semibold text-accent` link; title `text-sm font-medium`, time `text-xs text-text-muted` |
| Chart card (`ChartCard`) | standard card, `px-6 pt-6 pb-[22px]`, heading `text-base font-semibold`, plus an `sr-only` table |
| Chart without a chart | loading, empty and failed share one centered `text-sm text-text-muted` line, as tall as the chart (`h-[305px]`, research `h-[338px]`); failed has `role="alert"` |
| Chart axes and grid | `chart-styles.ts`: 12px `--color-chart-axis` labels, no axis lines, horizontal `3 3` grid in `--color-border` |
| Bars and line | research `--color-info`, 40px wide; score `--color-success`, 32px wide; corners 4px. Line `--color-accent` 3px, monotone, fill fading from 20% |
| Tooltip (`ChartTooltip`) | `rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-sm` |

**Pattern notes:**
A chart is sized with `responsive` and a height class, never an inline style. Its colors are
`var(--color-*)` strings, since `recharts` takes them as props.

### App page frame

Files: `app/profile/page.tsx`, `app/find-jobs/page.tsx`. Find Jobs uses the same frame at
`max-w-[1332px]` with `gap-6`. `AppNavbar`, then `main` with `px-4 md:px-8 lg:px-12 py-8` around a
`max-w-[936px]` column of cards with `gap-8`. The signed-in check and the cards sit inside
`<Suspense>`.

### Form card

Files: `components/profile/ProfileForm.tsx`, `ResumeUpload.tsx`, `field-styles.ts` (`CARD_CLASS`)
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | `bg-surface` |
| Border | `border border-border` |
| Border radius | `rounded-2xl` |
| Text — primary | page card title `text-xl font-bold`, smaller card title `text-lg font-semibold`, section `text-base font-semibold` |
| Text — secondary | `text-sm text-text-secondary` |
| Spacing | `p-5 sm:p-8`; sections `py-8 sm:py-12` split by `divide-y divide-border`; fields `gap-5` |
| Hover state | none |
| Shadow | `shadow-sm` |
| Accent usage | primary button, "Add role" link |

**Pattern notes:**
The standard card with more padding, as the profile design shows.

### Form fields

Files: `components/profile/TextField.tsx`, `SelectField.tsx`, `TagInput.tsx`, `field-styles.ts`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | raised `bg-surface shadow-sm`; filled `bg-surface-secondary`, no shadow |
| Border | `border border-border` |
| Border radius | `rounded-md` |
| Text — primary | `text-sm text-text-primary`; placeholder `text-text-primary/50` |
| Text — secondary | label `text-xs font-semibold tracking-wide uppercase text-text-label`; read only `text-text-secondary` |
| Spacing | `h-[42px] px-4` (`h-[38px]` inside a role card); label to control `gap-1.5` |
| Hover state | none |
| Shadow | raised only |
| Accent usage | `focus:border-accent focus:ring-1 focus:ring-accent` |

**Pattern notes:**
Use `CONTROL_CLASS`, `TONE_CLASS` and `LABEL_CLASS` instead of retyping them. Which fields are
filled or raised follows the design field by field. Selects hide the native arrow and use
`ChevronDown`. Disabled: `bg-surface-neutral/50 text-text-muted`, no shadow. A checkbox is the native
one at `size-3.5`, label `text-xs font-semibold text-text-label`, `gap-1.5`. A field or upload error
is `mt-2 text-sm text-error` with `role="alert"`.

### Form buttons

Last updated: 2026-12-25

| Button | Class |
| --- | --- |
| Primary | `rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90`; `h-10`, or `h-12 w-full` for submit |
| Secondary | `h-[41px] rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-text-dark shadow-sm hover:bg-surface-secondary` |
| Neutral (Add) | `h-[42px] rounded-md bg-surface-neutral px-4 text-sm font-medium text-text-dark hover:bg-border-light` |
| Text link | `text-sm font-semibold text-accent hover:opacity-80` with a `size-4` icon |
| Remove | `text-sm font-medium text-text-secondary hover:text-error`; a tag uses `×` in the same colors |

**Pattern notes:**
These follow the profile design. They are rounder and bolder than the older Secondary button
(`SignOutButton`) and the root error page button, which use `rounded-md font-medium`. Use these on
pages built from a design.

### Tags, upload area, nested card

| Element | Class |
| --- | --- |
| Removable tag | `h-[34px] rounded-md border border-border bg-background px-3 text-sm font-medium` |
| Upload area | `rounded-2xl border-2 border-dashed border-border bg-surface-secondary py-8`; dragging `border-accent bg-accent-muted` |
| Card inside a card | `rounded-lg border border-border bg-surface-secondary p-4 sm:p-5` |

### Save feedback and load error

Files: `components/profile/ProfileForm.tsx`, `ResumeUpload.tsx`, `app/profile/page.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | load error card `bg-surface` (standard card) |
| Border | load error card `border border-border` |
| Border radius | load error card `rounded-2xl` |
| Text — primary | success `text-sm text-success-foreground`; failure `text-sm text-error` |
| Text — secondary | upload hint `text-sm text-text-secondary` |
| Spacing | message under its control `mt-2`; view link `mt-3 gap-1` |
| Hover state | view link `hover:opacity-80` |
| Shadow | load error card `shadow-sm` |
| Accent usage | view link: the Text link style below, with `ExternalLink` at `size-4` |

**Pattern notes:**
While busy, the button is disabled (`disabled:opacity-60`) and its label changes ("Saving...",
"Uploading..."). Success uses `role="status"`, failure `role="alert"`, in plain words. A failed load
shows the error card with no form, so nothing can be saved over. The upload area changes only its
two lines of text between empty, uploading and uploaded. Anything showing a signed URL or a file
name takes `ph-no-capture`, which keeps it out of PostHog, and so does a file input itself. Dropdowns start with an empty "Select..."
option.

### Extract from Resume button

File: `components/profile/ExtractResumeButton.tsx`
Last updated: 2026-12-26

The Secondary form button with `flex items-center gap-2` and a `Sparkles` icon (`size-4 text-accent`),
`mt-4` below the upload area. While busy it is disabled and reads "Extracting...". Success is
`mt-2 text-sm text-success-foreground` with `role="status"`; failure `mt-2 text-sm text-error` with
`role="alert"`. Shown only when a resume is stored.

`ProfileEditor.tsx` renders nothing of its own: it wraps the resume card and the form.

### Generate Resume block

File: `components/profile/GenerateResumeButton.tsx`
Last updated: 2026-12-26

The foot of the resume card: `mt-6 border-t border-border pt-4`, with a `text-sm text-text-secondary`
prompt and the Primary form button (`FileText` icon, `size-4`), stacked below `sm`. While busy it is
disabled (`disabled:opacity-60`) and reads "Generating...". Under it, each `mt-3`: success
`text-sm text-success-foreground` (`role="status"`), failure `text-sm text-error` (`role="alert"`),
and the "View generated resume" Text link with `ExternalLink`, `ph-no-capture`.

The resume PDF itself is not styled with these classes. Its one template is
`components/resume/ResumeDocument.tsx` (see library-docs.md).

### Connected account row

File: `components/profile/ConnectedAccounts.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | card `bg-surface` (`CARD_CLASS`); icon tile `bg-linkedin-light` |
| Border | `border border-border` |
| Border radius | row `rounded-lg`; icon tile `rounded-md` |
| Text — primary | `text-sm font-semibold text-text-primary` |
| Text — secondary | status `text-xs text-text-muted` |
| Spacing | row `p-4`, `gap-4` |
| Hover state | button `hover:opacity-90` |
| Shadow | button `shadow-sm` |
| Accent usage | none; brand button `bg-linkedin text-linkedin-foreground rounded-lg text-sm font-medium` |

**Pattern notes:**
The LinkedIn mark is `LinkedInIcon.tsx`, since `lucide-react` has no brand icons.

### Attention banner

File: `components/profile/CompletionIndicator.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | `bg-error-wash` |
| Border | `border border-error-light` |
| Border radius | `rounded-2xl` |
| Text — primary | `text-xl font-bold text-text-primary`; ring value `text-[30px] font-bold` |
| Text — secondary | `text-sm leading-relaxed text-text-dark` |
| Spacing | `p-5 sm:p-8 gap-6` |
| Hover state | none |
| Shadow | `shadow-sm` |
| Accent usage | the optional `profileHref` link (`mt-4 text-sm font-semibold text-accent`, dashboard only); missing-field tags `rounded-sm bg-error-lightest text-xs font-bold text-error-medium`, ring `stroke-error` on `stroke-error-light` |

### Search card

File: `components/find-jobs/SearchControls.tsx`
Last updated: 2026-12-26

| Property | Class |
| --- | --- |
| Background | `bg-surface` |
| Border | `border border-border` |
| Border radius | card `rounded-2xl`; input and button `rounded-lg`; banner `rounded-md` |
| Text — primary | input `text-sm text-text-primary`; placeholder `text-text-primary/50` |
| Text — secondary | label `LABEL_CLASS` (from the profile form) |
| Spacing | card `p-6 gap-4`; label to input `gap-1.5`; input `h-[42px]`, button `h-10` |
| Hover state | button `hover:opacity-90` |
| Shadow | card, inputs and button `shadow-sm` |
| Accent usage | button `bg-accent`, input focus ring |

**Pattern notes:**
The result banner shows only after a search: `border-success-light bg-success-lightest text-sm
font-medium text-success-foreground` with a `Sparkles` icon in `text-success-alt`. A failed search
shows `text-sm text-error` with `role="alert"` in its place. While searching, the button is disabled
(`disabled:opacity-60`) and reads "Searching...". Input icons are `size-4
text-text-muted`. Inputs here are rounder (`rounded-lg`) than the profile form's, as each design shows.

### Filter bar

File: `components/find-jobs/JobFilters.tsx`
Last updated: 2026-12-26

| Property | Class |
| --- | --- |
| Background | `bg-surface` |
| Border | `border border-border`; `sm:border-l` before the dropdowns |
| Border radius | card `rounded-2xl`; dropdown `rounded-md` |
| Text — primary | dropdown `text-sm font-medium`: filter `text-text-darkest`, sort `text-text-label` |
| Text — secondary | search placeholder `text-text-primary/50` |
| Spacing | search `h-[52px]`, dropdowns `h-[34px] gap-2` |
| Hover state | none |
| Shadow | card and dropdowns `shadow-sm` |
| Accent usage | focus ring |

**Pattern notes:**
The search field has no border of its own. Dropdowns hide the native arrow and use `ChevronDown`.
While the list loads, the search icon becomes a spinning `LoaderCircle` and the card is `aria-busy`.

### Jobs table

File: `components/find-jobs/JobsTable.tsx`
Last updated: 2026-12-26

| Property | Class |
| --- | --- |
| Background | `bg-surface`; header row `bg-surface-secondary` |
| Border | card `border border-border`; rows `border-b border-border` |
| Border radius | card `rounded-2xl overflow-hidden`; company tile `size-8 rounded-md` |
| Text — primary | company `text-sm font-semibold text-text-primary`; role `font-medium text-text-dark` |
| Text — secondary | header `text-xs font-semibold tracking-wider uppercase text-text-secondary`; salary `text-text-label`; date `text-text-secondary` |
| Spacing | header `h-12`, row `h-[64.75px]`; cells `pl-6 pr-4`, first `pl-11` |
| Hover state | row `hover:bg-surface-secondary` |
| Shadow | `shadow-sm` |
| Accent usage | none |

**Pattern notes:**
The company tile is `border-border-light bg-surface-neutral` with a `size-4` `Building2` icon. Below
880px of width the table scrolls sideways inside its card. The whole row opens the job: the role is
the one focusable link, and every other cell (`relative`) has a hidden `absolute inset-0` copy,
because Safari cannot stretch one link across a row.
A missing salary ("Not listed") or score ("Not scored") is `text-text-muted`. With no jobs, the header
stays above `px-6 py-10 text-center text-sm text-text-muted`. When filters hide everything, that
line ends with a "Clear filters" link, `font-semibold text-accent hover:opacity-80`. Under the pagination, right-aligned in
`border-t border-border px-4 py-2 sm:px-6`, is `AdzunaCredit.tsx`: a "Jobs by Adzuna" link,
`h-[23px] min-w-[116px] text-xs font-medium text-text-secondary hover:text-accent`. The job page
puts the same credit under Apply Now (`gap-2`, right-aligned).

### Match score bar

File: `components/find-jobs/MatchScoreBar.tsx`
Last updated: 2026-12-26

Track `h-1.5 w-[93px] rounded-full bg-border-light` with `text-sm font-semibold text-text-dark`
beside it, `gap-2`. Fill from 90 `fill-success-alt`, from 80 `fill-info-medium`, below that
`fill-warning`. The fill is an SVG `rect`, so a score needs no inline style. Use this component on
the job details page too.

### Job details page

Files: `app/find-jobs/[id]/page.tsx`, `components/job-details/`
Last updated: 2026-12-26

`main` is `px-4 md:px-8 lg:px-12 pt-8 pb-12` around a `max-w-[796px]` column: the back link, then
cards `mt-7` below it with `gap-6` (`gap-4` between reasoning and skills). `main` has
`[font-optical-sizing:none]`, so headings are as wide as the design's.

| Element | Class |
| --- | --- |
| Card | `rounded-2xl border border-border bg-surface p-6 shadow-sm` |
| Info tile | `rounded-2xl border border-border bg-surface p-4 gap-3`, no shadow; icon box `size-10 rounded-lg`, icon `size-5`; value `text-sm font-semibold`, label `text-xs font-medium tracking-wide uppercase text-text-muted`. 2 columns, 4 from `lg` |
| Title | `text-2xl font-bold`; company `text-sm font-medium text-text-secondary`; logo box `size-14 rounded-xl border bg-surface-secondary` |
| Score badge | `rounded-full px-2.5 py-0.5 text-xs font-medium`; 70+ `bg-success-lightest text-success-foreground`, 50-69 `text-warning`, else `text-text-secondary`, both on `bg-surface-secondary` |
| Section icon | `size-7 rounded-lg`, icon `size-3.5`; `success-lightest`, `surface-secondary` or `accent-muted` |
| Heading | small: `text-xs font-semibold tracking-wide uppercase text-text-secondary`; large: `text-base font-semibold` |
| Body text | `text-sm leading-relaxed font-medium text-text-primary` |
| Excerpt note | under a cut-off description: `mt-4 border-t border-border pt-4`, `text-sm text-text-secondary`, then the Text link with `ExternalLink` |
| Skill tags | `rounded-full px-[11.5px] py-1 text-xs font-medium gap-1`, icon `size-3`; matched `bg-success-lightest text-success-foreground` (`Check`), gap `bg-accent-muted text-accent` (`X`) |
| Outline button | `h-[38px] rounded-lg border border-border px-[15px] text-sm font-medium`, `ExternalLink` `size-3.5` |
| Research button | `h-9 rounded-lg bg-accent px-[15px] text-sm font-medium`; busy `disabled:opacity-60`, "Researching..."; retry uses `RotateCw` |
| Apply button | full width `min-h-11 rounded-lg bg-accent text-sm font-medium` |
| Empty state | `py-12` centered; icon box `size-12 rounded-lg bg-surface-secondary`; title `mt-3 text-sm font-medium`; text `mt-1 max-w-[312px] text-sm text-text-muted` |
| Back link | `text-sm font-medium text-text-secondary hover:text-accent gap-[5px]`, `ChevronLeft` `size-4` |

### Company dossier

Files: `components/job-details/CompanyResearch.tsx`, `CompanyDossier.tsx`, `ResearchButton.tsx`
Last updated: 2026-12-26

| Element | Class |
| --- | --- |
| Body of the card | `flex flex-col gap-6 p-6 wrap-break-word` |
| Section | heading `text-xs font-semibold tracking-wide uppercase text-text-secondary`; content `mt-2`, the Body text above |
| List | `list-disc space-y-1.5 pl-5 marker:text-text-muted` |
| Tech tag | `rounded-full border border-border bg-surface-secondary px-[11.5px] py-1 text-xs font-medium text-text-dark` |
| Highlight (Your Edge) | `rounded-lg bg-accent-muted p-4` |
| Note (website not read) | `rounded-lg border border-border bg-surface-secondary p-4 text-sm text-text-secondary` |
| Sources | `border-t border-border pt-4`; links `text-xs text-text-secondary hover:text-accent break-all`, `ExternalLink` `size-3` |
| Empty section | `text-sm text-text-muted`, "Nothing found." |
| Progress and errors | `basis-full text-sm` under the header: progress `text-text-secondary` (`role="status"`), failure `text-error` (`role="alert"`) |

The design has only the empty state; the dossier follows the card's existing patterns.

### Account navbar

File: `components/layout/AccountNavbar.tsx` (job details only, as its design shows)
Last updated: 2026-12-26

`h-16 border-b border-border bg-surface px-4 md:px-8`; `Logo size="small"` (83×28); links
`text-sm font-medium text-text-dark`, active `text-accent`, `gap-6` (`gap-3` below `sm`);
`CircleUser` `size-[22px] text-text-muted`; then `SignOutButton variant="navbar"`, a plain
`text-text-secondary` link with a `LogOut` icon. Below `sm` the account icon is hidden and Sign out is
the icon only. Below 360px the links are `text-xs`.

### Pagination

File: `components/find-jobs/JobsPagination.tsx`
Last updated: 2026-12-26

| Property | Class |
| --- | --- |
| Background | footer `bg-surface-secondary/50`; button `bg-surface` |
| Border | `border border-border`; current page `border-accent-light` |
| Border radius | `rounded-md` |
| Text — primary | button `text-sm font-medium text-text-label`; counts `font-semibold text-text-primary` |
| Text — secondary | `text-sm text-text-secondary`; disabled `text-text-muted` |
| Spacing | footer `px-6 py-4`; buttons `h-[34px] gap-2` |
| Hover state | `hover:bg-surface-secondary` |
| Shadow | `shadow-sm` |
| Accent usage | current page `bg-accent-muted text-accent` |

**Pattern notes:**
Buttons are links; a disabled Previous or Next is a `span` with `aria-disabled`. Below `sm` they
show `ChevronLeft` and `ChevronRight` (`size-4`) with the word kept for screen readers.

### Icons

App pages use `lucide-react`, with `aria-hidden`. The login page keeps its own inline SVGs.

### Login card

File: `app/(auth)/login/page.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | page `bg-glow-auth`; card `bg-surface/65 backdrop-blur-xl` |
| Border | `border border-surface` |
| Border radius | `rounded-3xl` |
| Text — primary | `text-[29px] leading-9 font-bold tracking-[-0.01em] text-text-darkest` |
| Text — secondary | `text-base text-text-slate-medium` |
| Spacing | `p-6`, `md:py-10`, halves `md:px-8 lg:px-10` |
| Hover state | none |
| Shadow | `shadow-xl shadow-accent/10` |
| Accent usage | shadow tint |

**Pattern notes:**
Follows `context/designs/login.png`, except the sign-in half is centered vertically (the user's choice).
Phones stack with sign-in first. Logo uses `size="large"`. Login only.

### LoginIntro (feature list)

File: `components/auth/LoginIntro.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | none (sits on the login card); icon tile `bg-accent-light` |
| Border | divider `border-border-muted` |
| Border radius | icon tile `rounded-lg` |
| Text — primary | h2 `text-[28px] lg:text-4xl font-bold tracking-[-0.02em] text-text-darkest`; row title `text-sm font-bold text-text-darkest` |
| Text — secondary | body `text-base leading-[23px] text-text-slate-medium`; row text `text-xs text-text-slate-medium` |
| Spacing | rows `gap-2.5`; tile to text `gap-4` |
| Hover state | none |
| Shadow | none |
| Accent usage | `text-accent` icons |

**Pattern notes:**
Icons are inline stroke SVGs on a 24 grid: `strokeWidth="2.4"`, round caps and joins.

### OAuth button

File: `components/auth/OAuthButtons.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | `bg-surface/60` |
| Border | `border border-border-muted` |
| Border radius | `rounded-lg` |
| Text — primary | `text-base font-semibold text-text-darkest` |
| Text — secondary | none |
| Spacing | `px-4`, icon to label `gap-4`, between buttons `gap-4` |
| Hover state | `hover:bg-surface`; `disabled:opacity-60` |
| Shadow | none |
| Accent usage | none |

**Pattern notes:**
`h-12`, like the homepage CTA buttons. Sized and rounded for the login design; app pages use the
secondary button below. Icons are `size-6` (`GoogleIcon` with `fill-google-*`, `GitHubIcon` with `fill-current`).

### Secondary button

File: `components/auth/SignOutButton.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | `bg-surface` |
| Border | `border border-border` |
| Border radius | `rounded-md` |
| Text — primary | `text-sm font-medium text-text-primary` |
| Text — secondary | none |
| Spacing | `px-4 py-2` |
| Hover state | `hover:bg-surface-secondary`; `disabled:opacity-60` |
| Shadow | none |
| Accent usage | none |

**Pattern notes:**
`variant="link"` (dashboard foot) and `variant="navbar"` (`AccountNavbar`) are the plain
`text-text-secondary` link with a `LogOut` icon; only `navbar` hides its label on phones.
While pending, the button is disabled and its label changes ("Signing out..."). A failure shows
`text-sm text-error` under the button with `role="alert"`.

### Error message

File: `components/auth/SignInError.tsx`
Last updated: 2026-12-25

| Property | Class |
| --- | --- |
| Background | `bg-surface-secondary` |
| Border | none |
| Border radius | `rounded-md` |
| Text — primary | `text-sm text-error` |
| Text — secondary | none |
| Spacing | `px-4 py-3` |
| Hover state | none |
| Shadow | none |
| Accent usage | none |

**Pattern notes:**
Plain human wording and `role="alert"`; never the raw error.

### Analytics (no visuals of their own)

`components/analytics/TrackedLink.tsx` is a `next/link` that captures `cta_clicked`; it takes the same
classes as the link it replaces. `PostHogIdentify.tsx` and `SignInFailedEvent.tsx` render nothing.

### Root error page

File: `app/global-error.tsx`. Imports `globals.css` and Inter itself. The standard card at
`max-w-[420px]`, heading and body as above, and a primary button `rounded-md bg-accent px-4 py-2
text-sm font-medium text-accent-foreground hover:opacity-90` labelled "Try again".

### Page frame

Marketing pages use `max-w-[1280px]` with `border-x border-border-light` around the content, inside a `px-4 md:px-8 lg:px-12` gutter that matches the Navbar.
