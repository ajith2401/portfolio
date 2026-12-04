# Phase 2 audit — 2026-12-04

Scope: the public site (`portfolio`) and the CMS (`portfolio_admin`). **Nothing is committed, pushed or deployed.** No production database, hosting setting or branch was touched. Tamil content was not edited.

## 1. Reports in this folder

| #   | Report                       | Covers                                                                    |
| --- | ---------------------------- | ------------------------------------------------------------------------- |
| 01  | this file                    | summary, changed files with reasons                                       |
| 02  | `02-CMS_REPORT.md`           | unsaved guard, search, archive, comments, contract, type-check, CMS ideas |
| 03  | `03-COMPATIBILITY_REPORT.md` | Node, framework versions, browsers, Tamil                                 |
| 04  | `04-SECURITY_REPORT.md`      | changes, dependency reachability, open findings                           |
| 05  | `05-BROWSER_REPORT.md`       | 8 viewports × light/dark sweep, axe, fixes                                |
| 06  | `06-PERFORMANCE_REPORT.md`   | lab measurements only                                                     |
| 07  | `07-SEO_LIFECYCLE_REPORT.md` | canonicals, revalidation, SEO branch comparison, slugs                    |
| 08  | `08-TESTING_REPORT.md`       | what ran, results, what did not run                                       |
| 09  | `09-PENDING_APPROVAL.md`     | everything that needs your go-ahead                                       |
| 10  | `10-ROADMAP.md`              | P0–P3                                                                     |

## 2. Headline results

- **Fixed and verified in a browser (local data, Chromium emulation):**
  - `/devfolio` now renders the project list in its server HTML (it used to ship only a loading skeleton);
  - the light-theme flash before dark mode applies is gone;
  - 3 WCAG contrast failures and 1 unlabelled select;
  - code blocks overflowing the page at 320–1024 px.
- **Fixed and covered by tests:** canonical/noindex coverage on policy pages, admin search bounds, archive/restore, comment moderation, image validation by magic bytes, `__proto__` keys, Tamil-title slug creation, a real type-check.
- **Not fixed (needs approval):** dependency upgrades, the revalidate URL, production slug repair, the SEO branch port, the Books default. See `09-PENDING_APPROVAL.md`.

## 3. Changed files and why

### portfolio (public site)

| File                                                                                                                         | Why                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/devfolio/DevfolioClient.js`                                                                                         | dropped `useSearchParams` (it forced the list out of the static HTML); reads the URL after mount; labelled the category select and search input |
| `src/app/devfolio/page.js`                                                                                                   | `revalidate = 3600` so new projects appear within an hour (was never)                                                                           |
| `src/app/layout.js`                                                                                                          | inline pre-paint theme script + `suppressHydrationWarning` (no light flash in dark mode)                                                        |
| `src/app/globals.css`                                                                                                        | `pre` scrolls instead of widening the page; theme-aware `pre` colours; `.btn-accent` for readable filled buttons                                |
| `src/app/about/AboutClient.jsx`                                                                                              | "Contact Me" button uses `.btn-accent` (contrast was 1.72:1 / 1.42:1, invisible on hover)                                                       |
| `src/app/{cancellation-refund,privacy-policy,shipping-delivery,subscription-verified,terms-conditions,unsubscribed}/page.js` | canonical and robots metadata                                                                                                                   |
| `src/app/checkout/[orderId]/layout.js`, `offline/layout.js`, `photography/layout.js`, `photography/[slug]/layout.js` (new)   | metadata for client-only pages (noindex where private)                                                                                          |
| `src/models/{project,techblog}.model.js`, `src/utils/slugGenerator.js`                                                       | `generateAsciiSlug`, so Tamil titles get a valid ASCII slug (byte-identical with admin)                                                         |
| `src/lib/content-contract/structured-data.js`, `CONTRACT.lock.json`                                                          | JSDoc-only type fixes found by the type-check; lock re-generated (identical in both repos)                                                      |
| `.github/workflows/ci.yml` (new)                                                                                             | tests, lint, contract lock, cross-repo drift check                                                                                              |
| `tests/canonical-coverage.test.mjs`, `tests/devfolio-ssr.test.mjs` (new)                                                     | regression tests for the above                                                                                                                  |
| `docs/phase2-2026-12-04/` (new)                                                                                              | these reports                                                                                                                                   |

### portfolio_admin (CMS)

| File                                                                                                                       | Why                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/admin-search.js` (new); `api/{tech-blog,projects,writings}/route.js`                                              | bounded, escaped search with a time limit                                                                                                                          |
| `src/lib/comment-moderation.js`, `src/app/api/comments/`, `src/app/admin/comments/` (new); `AdminShell.jsx`                | comment moderation page, API and nav item                                                                                                                          |
| `Dashboard/components/{ContentGrid,ContentList,ContentSection,StatusSelect}.js`                                            | archive with confirmation, restore to draft, unsaved-changes prompt                                                                                                |
| `editors/useDirtyTracking.js` (new), `editors/{TechBlog,Project}Editor.js`                                                 | dirty tracking for the unsaved guard                                                                                                                               |
| `src/components/ui/dialog.jsx` | `role="dialog"` + `aria-modal` on the shared editor modal (screen readers were not told it is a modal; found by e2e spec 27) |
| `src/lib/image-validation.js` (new), `api/upload-image/route.js`                                                           | type check by magic bytes, 5 MB cap                                                                                                                                |
| `src/lib/content-update.js`, `api/{tech-blog,projects}/[id]/route.js`                                                      | rejects `__proto__` and other unsafe keys                                                                                                                          |
| models, `slugGenerator.js`, contract files                                                                                 | same as the public site (kept byte-identical)                                                                                                                      |
| `scripts/report-content-slugs.mjs` (new)                                                                                   | read-only slug report for the production review                                                                                                                    |
| `tsconfig.check.json` (new); `package.json`, `package-lock.json`                                                           | `check-types` now checks real code; TypeScript pinned as a devDependency. **Your `db:collections` line in `package.json` is untouched and sits in the same file.** |
| `.github/workflows/ci.yml` (new)                                                                                           | tests, lint, type-check, contract drift                                                                                                                            |
| `tests/security/*.test.mjs` (4 new, 1 changed), `tests/e2e/specs/26-*.spec.mjs`, `27-*.spec.mjs` (new), `tests/e2e/run.sh` | tests; `run.sh` refuses a stale server and now stops the whole server process group                                                                                |

Not mine, left untouched: admin `AGENTS.md`, `docs/ADMIN_UI_UX_AUDIT.md`, `docs/audit/`, `report_from_claude.md`, `scripts/read-db-collections.mjs`.
