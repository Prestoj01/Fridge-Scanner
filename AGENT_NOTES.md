# Agent notes

Notes from the daily code-improvement agent. Each run adds a dated entry; the
newest date is how the agent decides which repository to work on next.

## 2026-12-03

Changes pushed to `main`:

- Pinned today's date in `src/lib/mealPlan.test.ts`. `addToPlan` drops past
  days, so the tests began failing once their hard-coded dates passed, which
  would have blocked the next CI run and deploy.
- Shopping list: a failed "Copy list" now shows an error notice, and a
  successful copy is announced to screen readers.
- Review step: typing an ingredient that is already listed now says so
  instead of silently doing nothing.
- Share and "Save as image" buttons announce their result in a status region.
- Fixed a stale service-worker comment (removed AI API) and a misplaced doc
  comment in `src/lib/validate.ts`.
- README: `npm ci`, CI's Node version, and the Playwright browser install for
  end-to-end tests.

Checks: lint, Prettier, 143 unit tests, build, and the Playwright suite. The
four mobile visual snapshots (start screen, recipe card) differ in this
sandbox's Chromium build by the same pixel counts on unchanged `main`, so
they are an environment difference, not a regression.

Ideas for later:

- `package 2.json` at the root looks like an accidental Finder copy of an older
  `package.json`; confirm and delete it.
- `src/lib/blob.ts` (and its test) is no longer used by the app since the AI
  backend was removed; delete it if it won't come back.
- Other tests with fixed dates pass explicit "today" values and are safe, but
  any new date-based test should freeze the clock as the meal plan test does.
- The shopping list "Share" catch also swallows real errors (not only a
  closed sheet); it could fall back to copying like `ShareButton` does.
- `ShareButton` falls back to `window.prompt` when the clipboard is blocked;
  an inline, selectable link would be friendlier on mobile.
