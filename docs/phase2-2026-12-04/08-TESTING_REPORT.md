# Testing — 2026-12-04

All runs were local, against local test databases (`portfolio_e2e`, scratch DBs that were dropped afterwards). No test touched production. No existing assertion was weakened.

## Results (final state of the working tree)

| Check                           | portfolio                                                                                                      | portfolio_admin                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Unit / integration (`npm test`) | 219 tests: 216 pass, 0 fail, 3 skipped (same skips as before)                                                  | 739 tests: 738 pass, 0 fail, 1 skipped                                            |
| Lint                            | 0 errors, 53 warnings (was 52; the new one is a deliberate `setState` in the devfolio mount effect)            | 0 errors, 57 warnings                                                             |
| Type-check                      | — (JavaScript project)                                                                                         | `tsc -p tsconfig.check.json` exits 0; proven to fail on planted errors (see `02`) |
| Contract lock                   | `check` passes                                                                                                 | `check` passes; `peer` identical both ways                                        |
| Shared files                    | models, `slugGenerator.js`, `structured-data.js`, `CONTRACT.lock.json` are byte-identical across repos (`cmp`) | ← same                                                                            |
| Production build                | passes                                                                                                         | passes                                                                            |

## New tests

- Portfolio:
  - `tests/canonical-coverage.test.mjs`: every page has a canonical or is noindex.
  - `tests/devfolio-ssr.test.mjs`: 3 tests. **2 of the 3 fail against the old (HEAD) client**, so they really guard the fix.
- Admin:
  - `tests/security/`: `admin-search`, `book-status-guard`, `comment-moderation`, `content-allowlist` (new); `api-surface` (extended).
  - e2e `26-content-api-allowlist`, `27-search-archive-comments`.

## Admin end-to-end (Playwright, Chromium, local server on :3411)

- **Full suite run:** 138 tests, **105 passed, 33 failed** (56.9 min, while other heavy jobs ran on the same machine).
- **One failure was mine:** spec 27, "editor dialog asks before discarding unsaved changes". Root cause: the admin's own `Dialog` component (`src/components/ui/dialog.jsx`, unchanged since the first commit) had no `role="dialog"`. I added `role="dialog"` and `aria-modal="true"` to the component, not a weaker locator to the test. Afterwards, specs **02, 04, 26 and 27 pass: 27/27**. Specs 02 and 04 are the existing dialog accessibility checks and were re-run to rule out a regression.
- **The other 32 failures are all Poem Studio specs (18, 20, 21, 23, 24, 25).** No file changed in this phase belongs to Poem Studio. Evidence so far:
  - spec 25 fails when run alone too (7 of 8). `SkySection.jsx` is committed, but no file imports it, so the "Sky & Celestial" panel the spec expects is never rendered;
  - spec 24 looks for a `font-size-advice` test ID that does not exist anywhere in `src/`;
  - specs 18, 20, 21 and 23 were **not root-caused**. Most failures were long timeouts, which may partly be load. They should be re-run on a quiet machine and on a clean checkout of `main` to confirm they fail without this phase's changes.
- Not re-run after the final `dialog.jsx` change: the full suite (only specs 02, 04, 26 and 27 were). That change adds two attributes to a component no Poem Studio file uses.

## Browser and accessibility

See `05-BROWSER_REPORT.md`: 64 runs × 2 themes after the fixes, axe on 4 page/theme combinations. Emulation only; not physical devices.

## Not run

- WebKit and Firefox projects (none are configured).
- Production smoke tests (no production access in this phase).
- Load and performance tests beyond the lab sample in `06`.
