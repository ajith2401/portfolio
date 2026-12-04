# SEO and content lifecycle — 2026-12-04 (Phase 2, Phase 8)

## 1. Fixed in this phase (local, verified, not deployed)

### 1.1 Routes inheriting the homepage canonical (bug)

The root `layout.js` sets `alternates.canonical: 'https://www.ajithkumarr.com'`, and Next.js metadata inherits it. **Eight routes** declared no canonical of their own and so told search engines they were duplicates of the homepage:

`/cancellation-refund`, `/privacy-policy`, `/shipping-delivery`, `/terms-conditions`, `/subscription-verified`, `/unsubscribed`, `/photography`, `/photography/[slug]` (plus `/offline` and `/checkout/[orderId]`, which are now noindex).

- Policy pages now have a self-canonical.
- `subscription-verified` and `unsubscribed` are noindex with a self-canonical.
- New `photography/layout.js` and `photography/[slug]/layout.js` give a self-canonical (the slug is URL-encoded).
- New `offline/layout.js` and `checkout/[orderId]/layout.js` add noindex.
- **Guard:** `tests/canonical-coverage.test.mjs` walks every page route and fails if a route neither sets `alternates`, uses the writing-metadata helper, nor is noindex. It fails on HEAD (listing the 8 routes) and passes now.
- **Rendered check** (local production build, curl): `/privacy-policy` → canonical `/privacy-policy`; `/photography/portraits` → itself.

### 1.2 `/devfolio` served an empty project list to crawlers (bug)

`DevfolioClient` called `useSearchParams()` on a statically prerendered page, so the static HTML held only the Suspense fallback. Before the fix the local build's HTML contained **0** of 5 project titles; `/blog` (force-dynamic) contained 7 of 7.

- **Fix:** filter state starts at the defaults, and `?page`, `?category` and `?search` are applied from `window.location` after mount. URL syncing waits until that has happened, so shared links keep working.
- `/devfolio` was also prerendered **once per deploy** (`revalidate: false`), and admin project writes do not trigger revalidation. A newly published project was therefore invisible until the next deploy. Added `export const revalidate = 3600`.
- **Guard:** `tests/devfolio-ssr.test.mjs` (2 of 3 assertions fail against HEAD's client).
- Re-check after a rebuild: see the performance and browser reports.

## 2. Revalidation (lifecycle)

| Content           | Admin calls revalidate? | Public page caching                                   | Effect                                                   |
| ----------------- | ----------------------- | ----------------------------------------------------- | -------------------------------------------------------- |
| Writings (Quill)  | yes (`/api/revalidate`) | ISR + on-demand                                       | immediate                                                |
| Books / Spotlight | yes                     | `revalidate 3600` + on-demand                         | immediate                                                |
| Tech Blog         | **no**                  | `/blog` and `/blog/[id]` are force-dynamic            | immediate (rendered per request); the sitemap lags ≤ 1 h |
| Projects          | **no**                  | `/devfolio` was static forever; now `revalidate 3600` | ≤ 1 h after this change                                  |

**Owner action (production setting, not done):** in the **admin** hosting environment, set

```
PORTFOLIO_REVALIDATE_URL=https://www.ajithkumarr.com/api/revalidate
```

Use the **www** host, which is the canonical host. Do not use the apex: if the apex answers with a redirect (owner can check with `curl -sI https://ajithkumarr.com/api/revalidate`), a redirected POST can lose its body or turn into a GET. This was not verified from here, because no production request was made. `REVALIDATE_SECRET` must be the same value in both projects. After setting it, redeploy the admin, edit a writing, and confirm the change appears without waiting an hour.

Optional later (P2): call revalidate from the admin's tech-blog and project routes as well (`/devfolio`, `/devfolio/<slug>`, `/sitemap.xml`).

## 3. Branch `fix/seo-canonical-wnc-20237597` vs `main` (read-only comparison)

- One commit, `0b89e51`, based on `9782cc7` (before `b8995f4`, `28f026d` and `115cc4c`). It touches 41 files (+3294 / −1586).
- **It conflicts with main in 9 files**: `blog/TechBlogClient.jsx`, `blog/page.js`, `devfolio/DevfolioClient.js`, `layout.js`, `page.js`, `quill/QuillClientPage.js`, `sitemap.js`, `lib/public/sitemap-entries.js`, `tests/sitemap-entries.test.mjs`.
- What it contains:
  - removes the root-layout canonical and gives every page its own (cleaner than main's override approach; it also removes the `/offline` P3);
  - splits the homepage into `HomeClient`;
  - SSRs the blog and devfolio lists (main now does devfolio in a smaller way, §1.2);
  - drops `?returnPage=` from Quill card links;
  - `proxy.js` returns 410 for blocked ObjectIds first;
  - adds docs (canonicalisation audit, GSC remediation, live HTTP audit JSON) and a regression test with 8 cases (Tamil slug canonicals, ObjectId → slug redirects, published-only detail pages).
- **Recommendation:** do **not** merge. Port these by hand, each as its own reviewed change:
  1. `seo-canonical-regression.test.mjs` cases that are not already covered;
  2. removing the root canonical (main's coverage test keeps it safe);
  3. Quill `returnPage` cleanup (main's Quill cards currently emit `returnPage` hrefs; 2 seen in local HTML);
  4. the `proxy.js` 410 ordering.

  Not done: it needs your decision (see the pending-approval list).

## 4. Slug lifecycle

- **Writings:** `scripts/backfill-slug-registry.mjs` (existing, dry-run by default). It was run against the local synthetic DB only: 18 slugs, 0 conflicts, 0 invalid. **Production run: owner approval needed** (off-hours, with `--apply`).
- **Tech Blog and Projects:** new **read-only** `scripts/report-content-slugs.mjs` (admin). It reports missing, invalid and duplicate slugs and proposes collision-free ASCII replacements. It has no apply mode by design. It was verified on a scratch DB with planted problems (1 missing, 1 Tamil-only invalid, 1 duplicate): correct counts, and nothing was written (the DB was dropped afterwards).
- **Proposed production procedure (approval needed):**
  1. Run the report against production read-only (`secondaryPreferred`).
  2. Review the proposals.
  3. Take a backup.
  4. Apply with a one-off `updateOne` per ID. Tech Blog and Project have **no slug history** (only Books do), so changing a published document's slug breaks its old URL. Change only missing or invalid slugs, and add a redirect for any public URL that changes.
  5. Re-run the report until it shows 0.
- **No production index was created.** The schema declares `slug` unique. If production has duplicates, building the index will fail, so run the report first.
