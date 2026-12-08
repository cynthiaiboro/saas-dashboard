# saas-dashboard

Fintech-themed SaaS payments-ops dashboard (admin/viewer roles, transactions
table, charts, settings) — a portfolio project. This file tracks the actual
stack and rules for the codebase as it grows; keep it in sync as things land.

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

## Stack — planned, not yet added

Don't assume these exist until they appear in `package.json`:

- shadcn/ui (component primitives)
- TanStack Query (server state) and TanStack Table (data table)
- Recharts (charts)
- Zod (runtime validation at boundaries)
- Playwright (e2e tests)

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
