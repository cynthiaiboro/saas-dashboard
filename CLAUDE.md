# saas-dashboard

Fintech-themed SaaS payments-ops dashboard (admin/viewer roles, transactions
table, charts, settings) — a portfolio project. This file tracks the actual
stack and rules for the codebase as it grows; keep it in sync as things land.

## Stack — installed now

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4
- ESLint (`eslint-config-next`)
- Vitest + @testing-library/react + jsdom for unit/component tests

## Stack — planned, not yet added

Don't assume these exist until they appear in `package.json`:

- shadcn/ui (component primitives)
- TanStack Query (server state) and TanStack Table (data table)
- Recharts (charts)
- Zod (runtime validation at boundaries)
- Auth.js (auth, sessions, roles)
- Prisma or Drizzle (database access)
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
