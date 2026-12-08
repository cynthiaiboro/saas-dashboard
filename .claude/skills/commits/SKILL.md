---
name: commits
description: Commit conventions for saas-dashboard. Use whenever staging or committing changes in this repo.
---

# Commits

- Keep commits small: one logical change per commit (a schema change, a
  new route, one component, a config fix). Don't batch a day's worth of
  work into a single commit.
- Commit as soon as a slice is working and verified (build/tests pass),
  rather than waiting for a larger milestone to finish.
- Before committing, run `git status` and review the diff — stage only
  the files that belong to this logical change.
- Write the message as: a short imperative summary line (what changed),
  then (if non-obvious) a line or two on *why* — not a restatement of the
  diff.
- Never commit `.env*` files or print connection strings / secrets in a
  commit message. `.env.local` holds the Neon `DATABASE_URL` /
  `DATABASE_URL_UNPOOLED` and must stay untracked.
- End commit messages with:
  `Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>`
