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
| Navbar | `components/layout/Navbar.tsx` | `border-b border-border-light bg-surface`; `px-4 md:px-8 lg:px-12`; inner `h-[81px] max-w-[1280px]`; links `text-base text-text-darker hover:text-accent`; button `rounded-md bg-text-slate px-5 py-[11px] text-sm font-medium text-accent-foreground` |
| Footer | `components/layout/Footer.tsx` | `min-h-[136px] bg-surface md:pr-14 md:pl-9`; links `text-base text-text-darker` |
| Logo | `components/layout/Logo.tsx` | `public/logo.png` at 124×42, or 148×50 with `size="large"` (login), links to `/` |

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

File: `app/dashboard/page.tsx` (placeholder until feature 14)
Last updated: 2026-12-25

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
