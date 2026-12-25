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
| Logo | `components/layout/Logo.tsx` | `public/logo.png` at 124×42, links to `/` |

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

### Page frame

Marketing pages use `max-w-[1280px]` with `border-x border-border-light` around the content, inside a `px-4 md:px-8 lg:px-12` gutter that matches the Navbar.
