# saas-dashboard

Fintech-themed SaaS payments-ops dashboard (admin/viewer roles, transactions
table, charts, settings) — a portfolio project. This file tracks the actual
stack and rules for the codebase as it grows; keep it in sync as things land.

## Design system

Editorial/Swiss-minimal SaaS look (Eleken-inspired brief), implemented in
plain Tailwind -- no component library.

- **Font**: Manrope (`next/font/google`, `--font-manrope`), replacing the
  create-next-app default Geist. One family for everything, no mono font
  in use (`<code>` falls back to the browser default monospace).
- **Tokens** (`src/app/globals.css`): `--background` (off-white page
  backdrop) vs `--surface` (brighter card backdrop) so cards read as
  floating panels, not a flat page. `--accent` is the brand/CTA color —
  reuses the dataviz skill's categorical "violet" slot rather than
  inventing a new hex, so it's validated and distinct from the status
  palette (no collision with critical=red, good=green, etc.).
  `--radius-card: 22px` is the one knob for every card's corner radius.
- **Shared classes** (`src/app/ui-classes.ts`): `cardClassName`,
  `buttonPrimaryClassName`, `buttonSecondaryClassName`, `inputClassName`,
  `pageHeadingClassName`. Every card/button/input across the app pulls
  from these instead of each component inventing its own spacing/radius/
  color -- change the look in one place, not N places.
- Primary actions are pill-shaped (`rounded-full`) and use `--accent`;
  secondary actions (logout, reset demo data, pagination) are bordered
  pills with no fill. Status color-coding (table dots, chart colors)
  is untouched by this pass -- it's the dataviz skill's validated
  palette, separate concern from brand chrome.
- The login page is the one asymmetric two-column layout (brief calls
  for "colourful product-focused visuals"): left is the sign-in form,
  right is a solid `--accent` panel with an inline-SVG sparkline and the
  same status-color dots used in the real KPI chart -- echoes the
  product's actual chart, not a generic stock illustration.
- `/` is a public marketing landing page (brand nav + "Log in" CTA, feature
  cards, a toned-down reuse of the login page's sparkline motif inside a
  normal `cardClassName` card rather than its own accent takeover). The
  transactions dashboard itself moved to `/dashboard`. `src/lib/route-guard.ts`
  treats `/` as always public; everything else still requires auth and
  `/settings/users` still requires admin (redirecting non-admins to
  `/dashboard` instead of `/`).

## Stack — installed now

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4
- ESLint (`eslint-config-next`)
- Vitest + @testing-library/react + jsdom for unit/component tests
- Prisma 7 + Neon Postgres, via the `pg` driver and `@prisma/adapter-pg`
  (Prisma 7 dropped schema-level `env()`; the client takes a driver adapter
  instead — see `src/lib/db.ts`). CLI commands load `.env.local` through
  `prisma7.config.ts`, using `DATABASE_URL_UNPOOLED` (direct) for migrations;
  the app client uses `DATABASE_URL` (pooled).
- Auth.js v5 (`next-auth@beta`), Credentials provider only, JWT sessions.
  `src/lib/auth.config.ts` is edge-safe (no providers, no Prisma/bcrypt) and
  is what `src/proxy.ts` (Next 16's replacement for `middleware.ts`) uses for
  route gating. `src/lib/auth.ts` extends it with the Credentials provider
  for the API route and server components. No Prisma adapter — Credentials
  auth reads/writes `User` directly, an adapter isn't needed.
- `cacheComponents` is off in `next.config.ts`: this app is behind auth, so
  nearly every page reads the session and is inherently dynamic.
- `@faker-js/faker` for demo data. `src/lib/demo-data.ts` splits pure data
  shaping (`buildCustomersData`, `buildTransactionsData`, `buildRefundsData`,
  `pickTransactionStatus` — unit tested, no DB) from the I/O wrappers
  (`seedTransactionData`, `clearTransactionData`) used by both
  `prisma/seed.ts` and the admin-only `resetDemoData` server action
  (`src/app/settings/actions.ts`). Resetting never touches `User` rows.
- TanStack Query + **TanStack Table v8** (pinned — v9 is a from-scratch
  rewrite with a different API; don't bump without checking the changelog).
  `src/app/transactions-table.tsx` drives the transactions table; all
  filter/sort/page/search state lives in the URL via
  `src/lib/transactions-query.ts` (Zod schema + pure parse/serialize
  functions, unit tested). The `where` clause builder
  (`src/lib/transactions-repo.ts`) is also pure/tested, separate from the
  actual Prisma call.
- Zod, introduced early (at the `/api/transactions` query-param boundary)
  rather than waiting for Day 12 — multi-field query parsing is exactly the
  external-input case the TypeScript rules call out below.
- Admin-only refund via `src/app/refund-transaction-action.ts`, gated by the
  same `ensureAdmin()` used for `resetDemoData`. Only `succeeded`
  transactions are refundable (enforced in both the UI and the action).
- Recharts for the KPI charts (`src/app/kpis-section.tsx`). Aggregation is
  pure/tested (`computeKpis` in `src/lib/kpis.ts`) separate from the Prisma
  fetch. Chart colors follow the dataviz skill's reference palette exactly
  (documented hex values, not invented): status breakdown uses the fixed
  status tokens (succeeded=good, pending=warning, refunded=serious,
  failed=critical) since status literally is a good/bad state, not a
  nominal series; volume-over-time is a single series in categorical slot 1
  (blue). Both `kpis-section.tsx`'s and `transactions-table.tsx`'s queries
  use `placeholderData: keepPreviousData` so filter changes don't blank the
  UI mid-refetch. Known gap: the volume-over-time chart has no table-view
  twin (dataviz anti-pattern list flags this) — accepted for now since the
  raw transactions table below supplies the underlying data.

- `react-hook-form` + `@hookform/resolvers` + Zod for the profile form
  (`src/app/settings/profile-form.tsx`). The schema
  (`src/lib/profile-schema.ts`) is reused by both the client resolver and
  the `updateProfile` server action, which re-validates server-side.
  Session carries `user.id` now (added to the JWT/session callbacks)
  specifically so this action knows which row to update. Known limitation:
  the header reads the JWT session's cached name, so a name change won't
  show there until next login -- the DB and `/settings/users` are always
  current, only the header lags.
- Email is **not editable** in the profile form -- it's the login
  identifier, so changing it has no self-service path. `profileSchema`
  only has `name`; the form shows email as a disabled input (sourced
  from a separate `email` prop, not form state) purely for display.
- Login rate limiting (`src/lib/rate-limit.ts`), wired into
  `verifyCredentials`: 5 attempts per email per 5 minutes, in-memory and
  keyed by email. It's module-level state, so it resets on process
  restart / serverless cold start — fine for this demo, but a real
  multi-instance deployment would need a shared store (e.g. Upstash
  Redis) instead. A blocked attempt and a wrong password return the same
  generic error, so the rate limit itself never leaks externally.
- `src/app/error.tsx` (error boundary with retry) and `src/app/loading.tsx`
  (route-transition spinner) at the root, per Next.js App Router
  convention. Skeleton loading states (pulsing placeholders, not bare
  "Loading..." text) on the transactions table and KPI cards; explicit
  "no data" empty states on both chart cards when a date range has zero
  transactions.

- Playwright, config at `playwright.config.ts`. `e2e/*.spec.ts` covers
  login/logout, role gating (viewer blocked from `/settings/users`),
  table filter/sort/pagination, and refund permissions (admin-only,
  succeeded-only). Runs against the real Neon dev branch via
  `webServer: npm run dev` -- no separate test DB. `workers: 1` /
  `fullyParallel: false` because tests share that one database. The
  refund test mutates real rows, so re-seed (`npx prisma db seed`)
  after running `npm run test:e2e`. Vitest's config excludes `e2e/**` so
  the two runners don't collide.

- UI polish pass (no new dependency, decided against shadcn/ui): every
  dashboard page wraps its content in `src/app/page-container.tsx`
  (`mx-auto max-w-6xl`) so pages don't hug the left edge on wide screens --
  the login page deliberately does *not* use it (its own full-bleed
  centered layout). Status is shown as a colored dot + text everywhere
  (table rows, charts), using the shared `src/lib/status-colors.ts` map
  instead of two copies of the same `Record<TransactionStatus, string>`.
  Nav links get a visible hover background (`hover:bg-black/[.04]`), not
  just a text-color shift. The `saas-dashboard` brand text in the header
  is a `<Link href="/">` now (previously a plain `<span>` -- it didn't
  navigate anywhere).
- Session `maxAge` is 2 hours (`src/lib/auth.config.ts`), not Auth.js's
  30-day default -- a demo session shouldn't still be valid a week later.

## Deployment

- Deployed on Vercel (`deey-concepts/saas-dashboard`, linked to this
  GitHub repo), using the same Neon `production` branch as local dev --
  there's no separate staging database.
- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SECRET`, `AUTH_TRUST_HOST`
  are set on Vercel for both Production and Preview.
- **Gotcha hit during deploy**: `.env.local`'s `DATABASE_URL*` lines are
  wrapped in literal double quotes (Neon's own tooling writes them that
  way); `AUTH_SECRET` isn't. Piping `grep | cut` straight into
  `vercel env add` carried those quote characters into the stored
  secret, which broke Prisma's connection parsing in production
  ("Can't reach database server at base") while local dev worked fine
  (dotenv strips the quotes when loading the file, Vercel doesn't).
  Fixed by stripping the quotes with `sed` before piping. If `DATABASE_URL*`
  ever need to be re-set on Vercel, check for and strip surrounding
  quotes first.
- Also note: Vercel env vars are bound into a deployment at build time,
  not read live from the dashboard config -- changing a var requires a
  new deployment (`vercel --prod`) to take effect.
- `package.json` has `"postinstall": "prisma generate"`. `src/generated/prisma`
  is gitignored (generated code), and manual `vercel --prod` CLI deploys upload
  the local directory as-is so they worked even without this -- but Vercel's
  GitHub-integration auto-deploy does a fresh `git clone` + `npm install` with
  no generated client on disk, so every push failed to build
  (`Module not found: Can't resolve '@/generated/prisma/client'`) until this
  was added. The project's own `postinstall` always runs even though npm's
  script-approval gate blocks *dependencies'* install scripts (the
  `npm warn install-scripts` noise in every install log is unrelated to this).

## TypeScript rules

- Strict mode is on (`tsconfig.json`) — keep it on, don't widen it.
- No `any`. Use `unknown` + narrowing, or a proper type/generic.
- Explicit return types on exported functions and components; let inference
  handle local variables.
- No non-null assertions (`!`) without a one-line comment explaining why the
  value can't be null there.
- Once Zod is introduced, validate all external input (forms, API routes,
  DB rows) at the boundary — don't trust inferred types across a network or
  DB hop.

## Project conventions

- Code lives under `src/` with the `@/*` path alias pointing at `src/*`.
- Server Components by default; add `"use client"` only when a component
  needs state, effects, or browser APIs.
- Route handlers follow App Router conventions (`src/app/**/route.ts`).
- Tests live next to the code as `*.test.tsx` and run via `npm run test`.

## Git workflow

- Commit small and often: one logical change per commit (one schema change,
  one new route, one component), not whole-day batches.
- Each day in the build plan is a sequence of commit-sized steps, not a
  single commit — commit as soon as a slice works and is verified, don't
  wait until the whole day's work is done.
- See `.claude/skills/code-review` and `.claude/skills/commits` for how
  review and commit-message conventions apply in this repo.
