@AGENTS.md

# JobPilot: working memory

AGENTS.md (imported above) holds the rules and reading order. The `context/` files hold the specs.
This file records what those don't: what was learned while building. Feature status lives in
[context/progress-tracker.md](context/progress-tracker.md) and component classes in
[context/ui-registry.md](context/ui-registry.md), so don't copy either here.

## Maintaining this file

Update it at the end of each feature or significant session. Add decisions, user preferences and
traps that would cost time to rediscover. Edit or delete entries that are no longer true. Keep it short.

## How the user wants work done

- Build UI exactly as shown in `context/designs/*.png`, using the images in `public/`.
- Keep a visible gap between content and the screen edges at every width.
- 2026-12-25: never commit or push directly to `main`. Commit to `dev`, open a pull request, check
  for conflicts, and merge only if there are none. The steps are in `.claude/commands/dev-pr.md`
  (`/dev-pr`); follow them when asked to commit or push.

- 2026-12-26: `README.md` leads with how the app was planned and then built with Claude Code. Its
  screenshots (`docs/readme/`) use made-up data. Update its "Status and known limits" when that changes.

## UI workflow that worked

- `landing-page.png` is a 4x export: divide its pixels by 4 to get CSS pixels. It is 1448 wide,
  including a 4px frame on each side of a 1440px page. Check the scale of the other designs first.
- `logo.png` and the homepage images in `public/images/` are 4x with transparent padding and baked-in
  shadows. Display them at a quarter of their file size and don't add another shadow. The exception is
  the login page, whose design shows the logo at 148×50.
- Compare screenshots side by side with the design, and check 390, 1024, 1280 and 1440px.
  Checking only 1440px missed the navbar touching the edges at 1280px.
- Page gutter is `px-4 md:px-8 lg:px-12` around a `max-w-[1280px]` block. The navbar and page body
  must use the same gutter so they stay aligned.
- A card in a grid needs `min-w-0`, or one long unbroken name widens the whole page on phones.
  `wrap-break-word` alone does not prevent it.
- Forced line breaks that mimic the design use `min-[1376px]:block`; below that the columns are
  too narrow for them.

- App page designs differ in scale: `profile.png` is 2x (1470 CSS px wide), `find-jobs.png` is 4x (1440
  wide). Screenshot at the same width and scale, then compare edges and text boxes by pixel (Pillow is
  installed), not only by eye.

- `dashboard.png` is 4x (1440×1119) and matched at that size. It settled the specs' dashboard conflict.
- Tailwind orders `max-[359px]:` wrongly against `max-sm:`; write custom breakpoints in `rem`.
- `job-details.png` is 2x (1418 CSS px wide) and matched at 1418 with device scale 2.
- Inter's `opsz` axis makes 16px and larger text narrower than the app designs draw it;
  `[font-optical-sizing:none]` on the job details page fixed the title (7px short at 24px).
- Git Bash rewrites a `/path` argument into a Windows path: set `MSYS_NO_PATHCONV=1` when passing URL
  paths to a test script.

## Technical notes

- Checks: `npx tsc --noEmit`, `npx eslint app components lib actions agent proxy.ts`, `npm run build`.
- Signed-in pages can fail where signed-out ones and the build pass. To test them without touching the
  hosted project, build with `NEXT_PUBLIC_SUPABASE_*` pointed at a small local fake auth server
  (authorize, token, user, logout), then rebuild with the real settings.
- The proxy must not redirect Server Action requests (the browser gets a full-page error), so every
  action and protected page checks the user itself. In a Client Component that awaits an action, catch
  network failures and call `unstable_rethrow` first so `redirect()` still works.
- `next.config.ts` has `cacheComponents` and `partialPrefetching` on. Read the Next.js docs in
  `node_modules/next/dist/docs/` before writing data-fetching or request-time code.
- Try server features under `next dev` as well as a build. 2026-12-26: the user's running dev server
  ignored `serverExternalPackages` (failing on the `skia` `.node` file, then breaking every page),
  while a freshly started one was fine. Restart the dev server after changing that setting.
- Session recording reads input values, so a file input needs its own `ph-no-capture`, not only the
  box around it.
- `next/image`: `priority` is deprecated (use `preload` or `loading="eager"`). Only qualities 75 and
  90 are allowed.
- Tailwind v4 runs through the `@tailwindcss/turbopack` loader. There is no PostCSS or Tailwind config.
- `max()` with a percentage inside a `radial-gradient` radius made Chrome drop the whole background.
  The build still passed, so check gradients visually.
- Inter is loaded with the `opsz` axis, which the heading letter spacing was tuned against.

## Backend: Supabase

- 2026-12-25: the user replaced InsForge with Supabase because InsForge is closed to new signups.
- With it, the specs now use `proxy.ts`, a private `resumes` bucket with signed URLs, and
  `resume_pdf_path` (was `resume_pdf_url`).
- This project auto-grants new `public` tables to `anon` and `authenticated`, so enable RLS in the
  same migration as every `create table`.

## AI: Google Gemini

- 2026-12-26: the user chose Gemini over OpenAI, and `gemini-3.5-flash-lite`. Usage rules are in the
  Gemini section of `library-docs.md`.
- The key is `GEMINI_API_KEY` in `.env.local`, and real calls with made-up data work.
- To test AI features for real, build against the fake server with `NEXT_PUBLIC_POSTHOG_KEY=` and
  `NEXT_PUBLIC_POSTHOG_HOST=` empty. `next start` still reads the Gemini key from `.env.local`.
- Make test PDFs from HTML with headless Chrome (`--print-to-pdf`), and drive signed-in pages over
  Chrome's DevTools protocol with Node's built-in `WebSocket`. No test packages are needed.

## Resume PDF (feature 08)

- 2026-12-26: the user asked for one consistent, professional template with the same writing style on
  every resume, and chose a separate file over replacing their upload.
- Read generated PDFs, not just their text: `pdf-parse`'s `getScreenshot()` turns a page into a PNG.
- The model got verb tense wrong until each role was sent with an explicit `tense`. Run generation a
  few times before trusting a wording change.

## PostHog

- The repo sends to project 844793 (`posthog.json`). The claude.ai PostHog connector had no access
  to it on 2026-12-25, and the `hog` CLI named in `AGENTS.md` was not on the PATH.
- `NEXT_PUBLIC_*` is inlined into server code too, so testing other values needs a rebuild.
- To test events, add PostHog to the fake server above. The browser posts to `/e/` (gzip or base64),
  `posthog-node` to `/i/v1/analytics/events`. Headless Chrome needs a normal user agent, or
  `posthog-js` drops events as a bot.
- 2026-12-26: the user chose PostHog over the database for the dashboard charts (feature 17).
- The connector sees only project 838036, which holds a React Native app's events, none of JobPilot's.
  The separate `posthog` MCP server was not signed in.
- Test the charts by answering `/api/projects/844793/query/` from the fake server, and give
  `next start` any `POSTHOG_PERSONAL_API_KEY`. HogQL syntax can be checked on 838036 with `execute-sql`.

## Job search (feature 10)

- Adzuna's descriptions mostly end before the requirements. The first scoring instruction treated that
  as a mismatch and scored plain title matches 40-45%. Check real scores after changing it.
- Adzuna reposts one advert per city, so one company can fill a whole page of results.
- To test failures, override a key at runtime: `GEMINI_API_KEY=x npx next start -p 3100`, or
  `ADZUNA_APP_KEY=x`. A process variable wins over `.env.local`.
- To check writes against the real schema, replay what the fake server received into the
  `postgres:16` container with the migrations applied.

## Company research (feature 13)

- Stagehand 4 differs from most examples online. The verified calls are in `library-docs.md`.
- Gemini sometimes answers "high demand" inside Stagehand. The dossier then has no sources and offers
  "Try again"; check `agent_logs` before suspecting the code.
- Guessing wrong-company matches is the weak spot: a different business with the same name can pass.
- Test runs spend the free browser hour (14 minutes used by 2026-12-26). An invented company name tests the
  miss path without opening a browser.
- `next dev` refuses `node --env-file`. To give a copy of the project the real keys, call
  `process.loadEnvFile(path)` in a small script and spawn `next dev` from it.

## Deployment: Vercel

- 2026-12-28: live at https://job-pilot-woad-pi.vercel.app (project `job-pilot`, Hobby plan, Node
  26.x). The CLI is signed in; it is not installed globally, so use `npx vercel@69.10.0`.
- Connected to GitHub: merging to `main` deploys production, and pushes to `dev` build previews. No
  Git-triggered deployment has run yet.
- The 10 variables in `code-standards.md` are set for production. Preview has only the two public
  Supabase ones, so it builds (without them `/login` fails to prerender); AI, search and PostHog do not
  work there, and sign-in returns to the live site.
- `vercel link` writes a `.env.local`, so never run it inside the repo.
- Supabase `site_url` is the live address, with the live and localhost `/callback` URLs allowed
  (`supabase/config.jsonc`, pushed 2026-12-28). Real sign-in on the live site is unconfirmed.

## Check before relying on

- The dashboard charts need `POSTHOG_PERSONAL_API_KEY` in `.env.local`. Without it they say they
  could not load. No real chart query has run yet (2026-12-26).
- The Supabase skill (`supabase:supabase`), `/architect`, `/imprint`, `/review`, `/recover` and
  `/remember` are available. No Stagehand or Browserbase skills are.

## Testing signed-in pages

- The fake storage also needs `/object/list/<bucket>` (finding the generated resume) and
  `/object/sign/...`.
- Skip OAuth: point the build at a fake server on `127.0.0.1` and set the cookie
  `sb-127-auth-token` to `base64-` plus a base64url session with an HS256 token. The fake needs
  `/auth/v1/user`, `/rest/v1/...` and `/storage/v1/...` with CORS.
- PostHog autocapture stays off until the fake answers `/array/<key>/config` with
  `{"autocapture_opt_out": false}`, so a "nothing sensitive was captured" test passes vacuously
  without it.
- Run it with `next start -p 3100`; the user's dev server is usually on 3000.
- For real query behaviour, have the fake server forward `/rest/v1` to a `postgrest/postgrest:v14.0`
  container (pulled) on the `postgres:16` one, with the migration applied and HS256 `PGRST_JWT_SECRET`.
- `next dev` allows one server per folder: copy the project (with `node_modules`) to the scratchpad.
  Copy `node_modules` on its own: `robocopy /XD context supabase` also drops folders of those names
  inside it.
- Another session's headless Edge may hold port 9333. Pick a free DevTools port.

## Open items (as of 2026-12-26)

- Search has saved jobs on the hosted project (2026-12-26). Filtering (11) is unconfirmed there, and
  company research (13) has not run there.
- The user reported feature 08 working (2026-12-26). A full resume extraction (07) on the hosted project
  is unconfirmed. Whether the Gemini key is on the free tier is unknown.
- 2026-12-25: feature 06 confirmed on the hosted project (a real save and first upload). Replacing
  a resume there, which needs the storage update policy, is still untried.
- A tag typed into Skills or Industries but not added with Add or Enter is dropped on save.
- The sign-up trigger is still unproven: the hosted project has one account. Check `profiles` after
  the next new sign-up. Profile saves upsert, so a missing row does not block them.

- 2026-12-25: auth (feature 02) is built. The user confirmed real sign-in works.
- Supabase project ref `ifkdnordneptgualxpwu`, changes made directly on the hosted project (no local
  stack). `.env.local` has the URL and publishable key. Don't read `.env.local`.
- Linked and verified 2026-12-25 with a test `todos` table, since dropped. Keep both `todos`
  migration files so local history matches the hosted project.
- Read hosted data with `npx supabase db query --remote --read-only "..."`. Keep the SQL on one line:
  on Windows `npx` cuts it at the first line break and returns an empty row without an error.
- The read-only role sees no grants in `information_schema`; check them with `has_table_privilege()`.
- CLI 3 targets the local stack unless `--remote` is passed. `db push --remote` also needs `--yes`.
- To test a migration first, apply it to a throwaway `postgres:16` container (already pulled) with
  stand-ins for `auth` and `storage`.
- 2026-12-25: Google and GitHub providers turned on (redirect URLs: see Deployment).
  Secrets are in the git-ignored `.env`. `supabase/config.jsonc` declares only
  the settings we own, so don't replace it with the `supabase init` default before a push.
- The user decided to stay on Supabase Auth, not Clerk, on the suggestion given.
- Ask before anything changes the hosted project. `config push` can overwrite dashboard settings.
- Homepage copy and images advertise out-of-scope features, and the testimonial is placeholder.
  Review both before launch.
- The last line of `.gitignore` is a chat prompt that appears to be pasted by accident.