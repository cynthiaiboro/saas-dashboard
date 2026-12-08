---
name: code-review
description: Code review checklist for saas-dashboard. Use before committing or when reviewing a diff in this repo.
---

# Code review

Check changes against this repo's own rules in `CLAUDE.md` before
considering a change done:

- **TypeScript**: strict mode respected, no `any`, explicit return types
  on exported functions/components, no unexplained non-null assertions.
- **Data access**: queries go through `src/lib/db.ts` (the Prisma client
  with the `pg` adapter); migrations use the direct URL, app code uses
  the pooled URL — don't hand-roll a second connection path.
- **Server/Client split**: Server Components by default; `"use client"`
  only where state/effects/browser APIs are actually needed.
- **Validation**: external input (forms, route handlers, params) is
  validated at the boundary once Zod is introduced — don't trust
  inferred types across a network or DB hop.
- **Role gating**: anything admin-only is enforced server-side
  (middleware / server action), not just hidden in the UI.
- **Tests**: new logic has a Vitest test living next to it
  (`*.test.tsx` / `*.test.ts`); `npm run test` and `npm run build` both
  pass before committing.
- **Scope**: the diff matches one commit-sized change — see the
  `commits` skill. Flag anything that should be split up.
