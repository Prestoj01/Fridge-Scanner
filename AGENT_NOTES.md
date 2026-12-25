# Agent notes

Notes from the daily code-improvement agent. Each run adds a dated entry; the
newest date is how the agent decides which repository to work on next.

## 2026-12-25

Changes pushed to `main`:

- Proposal #1 (approved by Preston): deleted `package 2.json`,
  `src/lib/blob.ts` and `src/lib/blob.test.ts`; issue closed.
- Shared recipe links longer than 200,000 characters are refused before
  decoding (`MAX_RECIPE_HASH_LENGTH`; the largest valid recipe is far below
  it), with tests.
- `SharedScreen` decodes the hash once per link (`useMemo`); first tests for
  the screen.
- `useWakeLock`: no second request while one is pending or a lock is held,
  and a failed `release()` is caught (first tests for the hook).
- Theme switch: a skipped view transition no longer leaves an unhandled
  rejection (`transition.ready` is caught), with a test.
- "Save as image": the canvas renderer loads through `retryOnce`, and a
  failed download says so instead of the generic "could not be made"
  message (first `ShareImageButton` tests).

Checks: lint, Prettier, unit tests, build, the Playwright suite, and a
headless smoke test of the built site.

Ideas for later:

- Vitest reports unhandled rejections only for the whole run, not as a
  failing test, so the "no unhandled rejection" tests spy on `.catch`.
- `ShareImageButton` revokes the download URL after 1 s; fine on desktop,
  untested on slow mobile downloads.
- The e2e suite cannot use the sandbox's preinstalled Playwright browser with
  `CI=1` (version mismatch); running without `CI` uses the installed Chrome.

## 2026-12-19

Changes pushed to `main`:

- Lazy screens (Saved, Plan, Shopping list, shared recipe, cooking mode) retry
  a failed download once. If it still fails, the error boundary says the page
  could not be downloaded, and "Try again" reloads the page, because React
  keeps a failed lazy import (new `src/lib/chunkLoad.ts`, with tests).
- Those screens show a "Loading…" line when their code takes longer than
  400 ms to arrive, instead of a blank area (`LoadingLine`, with tests).
- Recipe and week-plan "Add to shopping list" buttons become a "Shopping list
  is full" link to the list when it has no room (`noRoomFor`, with tests).
- Shopping list page: typed items that were already listed, or that did not
  fit, are now named in a notice instead of being dropped silently
  (`addOutcome`, first `ShoppingScreen` test).
- `index.html`: a `<noscript>` message instead of a blank page.

Checks: lint, Prettier, 170 unit tests, build, the Playwright suite (with the
installed Chrome), and extra one-off browser checks of a slow and a failed
screen download and a full list (not committed). The same four mobile visual
snapshots differ by the same pixel counts as on unchanged `main`
(environment difference, as before).

Proposal #1 (delete `package 2.json` and `src/lib/blob.ts`) still has no
answer from Preston.

Ideas for later:

- Shared recipe ids: no longer needed. Everything that stores recipes keys
  them by title, so the fixed `shared` id causes no duplicates now.
- `SharedScreen` decodes the URL hash on every render; a `useMemo` on `hash`
  would avoid repeat work (small gain).
- `useWakeLock` can hold two sentinels if the tab becomes visible while a
  request is still pending; harmless today, since the browser drops them on
  hide.
- The e2e suite cannot use the sandbox's preinstalled Playwright browser with
  `CI=1` (version mismatch); running without `CI` uses the installed Chrome.

## 2026-12-13

Changes pushed to `main`:

- Timer chime: a failed `AudioContext.close()` is now caught instead of
  becoming an unhandled promise rejection (with tests).
- Ingredient list: adding stops at 60 items and names are cut to 60
  characters, the same limits the saved list applies on load, so extras no
  longer vanish after a reload. The Review screen says when the list is full
  and disables Add.
- Shopping list: same fix at 100 items / 60-character names, with a "list is
  full" notice; `isOnList` uses the same name rule.
- Leftovers: "Remake it" now marks ingredients as use-soon even when their
  names contain extra spaces (first tests for `useScanFlow`).
- Shopping list: Copy and Share are hidden when every item is checked off,
  since they would only copy the heading.
- README: lists the two list limits.

Checks: lint, Prettier, 156 unit tests, build, the Playwright suite, and a
headless smoke test of the built site. The same four mobile visual snapshots
(start screen, recipe card) differ in this sandbox by the same pixel counts
as on unchanged `main`, so they are an environment difference.

Opened a proposal issue to delete `package 2.json` and the unused
`src/lib/blob.ts` (and its test); waiting for Preston's answer.

Ideas for later:

- `React.lazy` caches a failed chunk import, so the error boundary's "Try
  again" cannot reload a lazy screen that failed to load; retrying would need
  a fresh `lazy()` (or a page reload) on retry.
- The lazy screens use `fallback={null}`; a short, delayed loading line would
  help on slow connections before the service worker has cached them.
- "Add to shopping list" buttons on recipes stay unchanged when the list is
  full; they could say so.
- Shared recipes could get an id derived from their title, so other code
  that keys by id never sees duplicates.

## 2026-12-07

Changes pushed to `main`:

- Shopping list "Share": a real share error now falls back to copying the
  list; closing the sheet still does nothing.
- Recipe "Share": when the clipboard is blocked, an inline, selected,
  read-only link field replaces the `window.prompt` fallback.
- Saved page: keyed by recipe title instead of id. Every recipe opened from a
  share link has the id `shared`, so saving two of them gave duplicate React
  keys.
- README: project structure now lists the Plan screen and `e2e/`.

Only four changes: the rest of the code I read (storage, validation, input
limits, wake lock, timers, service worker) already handles failures well.

Ideas for later (still open from last time):

- `package 2.json` and the unused `src/lib/blob.ts` (with its test) can be
  deleted once Preston confirms neither is wanted.
- `playChime` uses `void context.close()`; a `.catch` would avoid a rare
  unhandled rejection.
- Shared recipes could get an id derived from their title, so other code
  that keys by id never sees duplicates.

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
