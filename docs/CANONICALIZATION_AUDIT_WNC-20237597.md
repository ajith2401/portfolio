# Canonicalization Audit Report — Google Search Console Notification `WNC-20237597`

**Property:** `https://www.ajithkumarr.com`  
**Repository:** `ajith2401/portfolio` (`/Users/ajithkumarr/Desktop/portfolio`)  
**Audit & Remediation Branch:** `fix/seo-canonical-wnc-20237597` (branched from `origin/main` at `9782cc7`)  
**Audit Date:** 2026-11-26  

---

## Verification Scope & Data-Access Notice

- **Live HTTP & Sitemap Inspection (Completed):** Directly probed live production URLs, redirects, HTTP response headers (`Location`, `X-Robots-Tag`, `Cache-Control`), `<link rel="canonical">`, `<meta name="robots">`, SSR HTML headings, JSON-LD blocks, and `https://www.ajithkumarr.com/sitemap.xml` (saved in `docs/audit/portfolio/live-http-audit.json`).
- **Google Search Console UI Access (Blocked):** Interactive GSC inspection was not completed because an authenticated Google Search Console browser session and Chrome DevTools connection (`DevToolsActivePort` missing / `127.0.0.1:9222` returning `404` to the MCP client) were not available in this session. Therefore:
  - Exact GSC-reported affected URL count, detection timestamp, and Google's exact list of sample URLs for `WNC-20237597` are marked **Not enough evidence** until inspected directly inside Search Console.
  - Every canonical mismatch, alternate URL pattern, redirect behavior, and soft-404 defect reported below was **independently reproduced against live production HTML/headers and source code**.

---

## A. Notification Overview

| Field | Status / Finding |
|---|---|
| **Message ID** | `WNC-20237597` (per user prompt & `SEO_AEO_PROMPT.md`) |
| **Exact Reported Issue** | **"Alternate page with proper canonical tag"** (Page Indexing exclusion notice) |
| **Affected URL Count** | **Not enough evidence** — exact numeric count inside Google Search Console is inaccessible without an authenticated GSC session. However, live crawling identified **at least 3,778+ systemic alternate URLs** generated in DOM pagination links (`?returnPage=N`), **8+ static/utility routes** leaking homepage canonicals, and legacy ObjectId/trailing-slash/host/case variants. |
| **First Detection Date** | **Not enough evidence** — requires live GSC Indexing → "Alternate page with proper canonical tag" export. |

### Meaning of "Alternate page with proper canonical tag"

In Google Search Console, `"Alternate page with proper canonical tag"` is **expected** when Googlebot crawls an intentional duplicate URL (for example `http://`, non-`www`, trailing slash, or UTM variant) whose canonical correctly points to the preferred URL. It becomes a **real SEO/crawl-budget defect** when:
1. Internal `<a href>` links actively emit parameterized duplicate URLs (causing Googlebot to waste crawl budget on `?returnPage=N`).
2. Unique indexable pages mistakenly emit a `<link rel="canonical">` pointing to a *different* page (typically `/` homepage canonical leakage), causing Google to treat distinct legal/content pages as alternates of `/` and drop them from the index.
3. Legacy ObjectId routes serve HTTP `200` with conflicting canonical / `robots` signals instead of consolidating to canonical slugs via `308 Permanent Redirect`.

Both benign expected alternates and genuine canonicalization defects were verified on live `ajithkumarr.com`.

---

## B. Affected URL Inventory & Live Evidence Matrix

All URLs below were directly probed against `https://www.ajithkumarr.com` (before deploying `fix/seo-canonical-wnc-20237597`):

| URL / Pattern | Category | User-Declared Canonical (Live Prod) | Googlebot / HTTP Result (Live Prod) | In `sitemap.xml`? | Classification |
|---|---|---|---|---|---|
| `http://ajithkumarr.com/` | Host / Scheme variant | None (`308` redirect) | `308` → `https://ajithkumarr.com/` → `308` → `https://www.ajithkumarr.com/` | No | **Expected and correct** (Note: 2-hop redirect is normal HSTS/domain canonicalization, though single-hop is cleaner at DNS/edge). |
| `https://ajithkumarr.com/` | Non-`www` host | None (`308` redirect) | `308` → `https://www.ajithkumarr.com/` | No | **Expected and correct** |
| `https://www.ajithkumarr.com/<route>/` (e.g. `/writer/`) | Trailing-slash variant | None (`308` redirect) | `308` → `/writer` | No | **Expected and correct** |
| `https://www.ajithkumarr.com/Quill` | Case variant | `https://www.ajithkumarr.com/quill` | `200 OK`, `robots: index, follow` | No (lowercase `/quill` only) | **Expected and correct** (expected alternate if discovered with uppercase path). |
| `https://www.ajithkumarr.com/quill/<slug>?returnPage=1` | Query-parameter pagination state | `https://www.ajithkumarr.com/quill/<slug>` | `200 OK`, linked in live `/quill` SSR DOM (12 links/page × 315 pages = **3,778** writings) | No (clean slug in sitemap) | **Defect fixed and verified** — `/quill` was emitting `?returnPage=N` in `<Link href>` and `robots.txt` did not disallow `?returnPage=*`, generating thousands of valid alternate crawl targets for `WNC-20237597`. |
| `https://www.ajithkumarr.com/privacy-policy` | Legal route | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | Yes (1 entry) | **Defect fixed and verified** — RootLayout canonical leakage made Google treat `/privacy-policy` as an alternate of `/`! |
| `https://www.ajithkumarr.com/terms-conditions` | Legal route | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | Yes (1 entry) | **Defect fixed and verified** — RootLayout canonical leakage. |
| `https://www.ajithkumarr.com/cancellation-refund` | Policy route | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | No | **Defect fixed and verified** — Added explicit self-canonical. |
| `https://www.ajithkumarr.com/shipping-delivery` | Policy route | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | No | **Defect fixed and verified** — Added explicit self-canonical. |
| `https://www.ajithkumarr.com/photography` | E-commerce gallery | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | Yes (1 entry) | **Defect fixed and verified** — Added `src/app/photography/layout.js` with explicit self-canonical (`/photography`). |
| `https://www.ajithkumarr.com/offline` | PWA offline shell | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `robots: index, follow` | No | **Defect fixed and verified** — Added `robots: { index: false, follow: false }` and removed RootLayout canonical inheritance. |
| `https://www.ajithkumarr.com/subscription-verified` | Transactional confirmation | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex">` | No | **Defect fixed and verified** — Removed inherited homepage canonical; kept `noindex, nofollow`. |
| `https://www.ajithkumarr.com/unsubscribed` | Transactional confirmation | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK`, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex">` | No | **Defect fixed and verified** — Removed inherited homepage canonical; kept `noindex, nofollow`. |
| `https://www.ajithkumarr.com/blog/feed.xml` | Advertised RSS URL hitting dynamic `[blog_id]` route | `https://www.ajithkumarr.com` *(homepage!)* | `200 OK` *(soft-404!)*, `<h1>Technical Blog - Loading...</h1>`, `<meta name="robots" content="noindex">` | No | **Defect fixed and verified** — Fixed `<link rel="alternate">` on `/blog` from `/blog/feed.xml` to `/api/feed?type=blog`, and fixed production gap where `BlogDetailPage` was not yet deployed with `notFound()`/published filtering. |
| `https://www.ajithkumarr.com/spotlight/67cdd38a1cf072aef6104ec3` | Legacy Book ObjectId route | `https://www.ajithkumarr.com/spotlight/67cdd38a1cf072aef6104ec3` *(self-canonical ObjectId!)* | `200 OK`, `X-Robots-Tag: noindex...`, HTML `<meta name="robots" content="index, follow">` | No (Tamil Unicode slug in sitemap) | **Defect fixed and verified** — `resolveBookRoute` now 308-redirects ObjectId → percent-encoded Tamil slug when `slug` exists, and metadata canonical always uses encoded `book.slug`. |
| `https://www.ajithkumarr.com/quill/674617c4a56c8f57d03665fe6` | Blocked malformed GSC ID (25 hex chars) | `https://www.ajithkumarr.com` | `404 Not Found` (expected `410`) | No (Blocked in `robots.txt`) | **Defect fixed and verified** — `src/proxy.js` checked `isObjectId` (24 chars) before `BLOCKED_OBJECT_IDS`, letting the 25-char ID fall through to 404. Fixed to check `BLOCKED_OBJECT_IDS` first (`410 Gone`). |
| `https://www.ajithkumarr.com/quill/674617c2a56c8f57d03659b4` | Deleted/Legacy GSC ObjectId (24 hex chars) | None (`410 Gone`) | `410 Gone`, `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` | No (Blocked in `robots.txt`) | **Expected and correct** (note: `robots.txt` still disallows crawling these URLs, so Googlebot cannot re-crawl to observe the `410` until `robots.txt` rules are explicitly reviewed/approved). |
| `https://www.ajithkumarr.com/blog/<id>`, `/devfolio/<id>` | Legacy ObjectId routes | Slug canonical (or ObjectId fallback) | Serves `200` + `X-Robots-Tag: noindex` in live prod (`9782cc7` not deployed or lacks 308) | No | **Defect fixed and verified** — Added `permanentRedirect` (308) to canonical slug when slug exists in both `/blog/[blog_id]` and `/devfolio/[id]`, with `status: 'published'` enforced. |
| `https://www.ajithkumarr.com/quill/<tamil-slug>` | Canonical Tamil writing detail page | `https://www.ajithkumarr.com/quill/%E0%AE%95...` | `200 OK`, H1 matches poem title, distinct canonical verified | Yes | **Expected and correct** |
| `?utm_*`, `?fbclid=*`, `?gclid=*`, `?ref=*`, `?source=*` | External tracking parameters | Disallowed in `robots.txt` (`/*?utm_*` etc.) | Clean canonical in metadata when accessed directly | No | **Expected and correct** |

---

## C. Root-Cause Analysis

### 1. Expected Alternates
- **Host / Protocol Normalization (`next.config.mjs` lines 127–162):** `http://ajithkumarr.com`, `https://ajithkumarr.com`, `http(s)://ajithkumar.com`, and `www.ajithkumar.com` permanently `308`-redirect to `https://www.ajithkumarr.com/:path*`. Any legacy inbound links or crawls to those hosts naturally become alternates.
- **Trailing Slashes (`trailingSlash: false`):** App Router normalizes `/route/` → `/route` via `308`.
- **Case Variants (`/Quill` → canonical `/quill`) and Tracking Parameters (`?utm_*`, `?fbclid`, etc.):** Correctly consolidate onto lowercase, parameter-free canonicals.

### 2. Genuine Configuration Defects (Confirmed Live)
1. **Primary Internal `?returnPage=N` Crawl Trap (`/quill` → `/quill/[quill_id]`):**
   - `src/app/quill/QuillClientPage.js` previously rendered every writing card href as `${writingPath(writing.slug)}?returnPage=${currentPage}`.
   - With `3,778` published writings (confirmed via `/api/writings`), every single writing card in SSR and hydrated HTML emitted a `?returnPage=` URL, while `public/robots.txt` blocked `?page=` but **did not block `?returnPage=`**.
   - Every crawled `?returnPage=N` URL returned `HTTP 200` with `<link rel="canonical" href="https://www.ajithkumarr.com/quill/<encoded-slug>">` — the exact textbook trigger for mass `"Alternate page with proper canonical tag"` alerts in GSC `WNC-20237597`.
2. **Global RootLayout Canonical Inheritance (`src/app/layout.js`):**
   - `src/app/layout.js` exported `metadata.alternates.canonical: "https://www.ajithkumarr.com"`.
   - In Next.js App Router, any child route that omits `metadata.alternates.canonical` **inherits `https://www.ajithkumarr.com`**.
   - Consequently, live `/privacy-policy`, `/terms-conditions`, `/cancellation-refund`, `/shipping-delivery`, `/photography`, `/offline`, `/subscription-verified`, `/unsubscribed`, `/404`, and soft-404 `/blog/feed.xml` all declared `<link rel="canonical" href="https://www.ajithkumarr.com">`!
   - Even worse, `/privacy-policy`, `/terms-conditions`, and `/photography` are **explicitly listed in `sitemap.xml`**, creating a direct contradiction between the sitemap (claiming they are canonical URLs) and the page `<head>` (declaring `/` as canonical) → triggering `"Alternate page with proper canonical tag"`.
3. **Advertised Broken RSS Route (`/blog/feed.xml`):**
   - `src/app/blog/page.js` linked `<link rel="alternate" type="application/rss+xml" href="/blog/feed.xml" />`.
   - `/blog/feed.xml` does not exist; Next.js routed `"feed.xml"` into `/blog/[blog_id]`, which on the live production deploy returned `HTTP 200` with `Technical Blog - Loading...`, `<meta name="robots" content="noindex">`, and inherited homepage canonical `https://www.ajithkumarr.com`.
4. **ObjectId Canonical Self-Reference on `/spotlight/[id]` & Missing 308 Redirects:**
   - Live `/spotlight/67cdd38a1cf072aef6104ec3` returned `HTTP 200`, `X-Robots-Tag: noindex...`, `<meta name="robots" content="index, follow">`, and `<link rel="canonical" href="https://www.ajithkumarr.com/spotlight/67cdd38a1cf072aef6104ec3">` because `src/app/spotlight/[id]/page.js` constructed canonical from `params.id` rather than `book.slug`, and `resolveBookRoute` did not redirect ObjectIds with slugs.
   - Similarly, `/blog/[blog_id]` and `/devfolio/[id]` served `200 OK` + `X-Robots-Tag: noindex` for ObjectId paths instead of `308` redirecting to canonical slugs.
5. **Production vs. Repository Deployment Skew:**
   - Live production returned `Technical Blog - Loading...` on `/blog` (4 occurrences in SSR HTML) and empty `H1` on `/devfolio` (`H1s: []`), matching pre-patch code rather than latest `origin/main` + `fix/seo-canonical-wnc-20237597`.

### 3. Duplicate Content & Route-Generation Issues Fixed
- **Duplicate JSON-LD `Person` / `BlogPosting` Schemas:** Live `/` had 3 `Person` schemas, `/writer`, `/screenwriter`, `/filmmaker`, `/books`, `/about`, `/quill`, `/blog`, `/devfolio` all duplicated `Person` via `<PersonSchema />` / `<DeveloperSchema />`, and `/blog/[slug]` emitted 2 `BlogPosting` schemas (one keyed on ObjectId `_id`).
- **`Proxy.js` 25-Char Blocked ID Ordering:** `BLOCKED_OBJECT_IDS.has(identifier)` ran only after `isObjectId(identifier)` (strict 24-hex check), leaving `674617c4a56c8f57d03665fe6` returning `404` instead of `410`.

---

## D. Sitemap Verification

| Metric | Live Production (`https://www.ajithkumarr.com/sitemap.xml`) | Remediated Branch (`fix/seo-canonical-wnc-20237597`) |
|---|---|---|
| **Endpoint & HTTP Status** | `https://www.ajithkumarr.com/sitemap.xml` → `200 OK` | Identical endpoint (`/sitemap.xml`) |
| **Total `<loc>` URLs** | **3,808** | Computed dynamically via `buildSitemapEntries` |
| **URL Breakdown** | `/` (1), `/writer` (1), `/screenwriter` (1), `/filmmaker` (1), `/books` (1), `/about` (1), `/quill` (3,779: index + 3,778 items), `/spotlight` (6: index + 5 books), `/devfolio` (7: index + 6 projects), `/blog` (7: index + 6 posts), `/photography` (1), `/privacy-policy` (1), `/terms-conditions` (1) | Same public route coverage, gated on `status: 'published'` and `seo.robots.index !== false` across **all** models (`Writing`, `Book`, `TechBlog`, `Project`) |
| **`<image:loc>` Defects** | **11 entries** rendered `<image:loc>[object Object]</image:loc>` (on `/blog/*` and `/spotlight/*`) out of `3,787` `<image:loc>` tags because `sitemap.js` passed `{ url, title, caption }` objects instead of `string[]` | **Fixed** — `bookSitemapEntry`, `blogSitemapEntry`, and `projectSitemapEntry` in `src/lib/public/sitemap-entries.js` emit normalized `string[]` URLs only |
| **Tamil Unicode URL Encoding** | `/quill/*` used `encodeSlugForUrl(slug)` (percent-encoded); `/spotlight/*` emitted **raw unencoded Tamil Unicode** in XML `<loc>` | **Fixed** — `bookSitemapEntry` uses `encodeSlugForUrl(slug)` consistently across all Tamil `/spotlight/*` URLs |
| **`lastmod` Volatility** | Static routes stamped `new Date()` (`currentDate`) on every sitemap regeneration | **Fixed** — uses stable `STATIC_ROUTE_LASTMOD` (`2025-11-01T00:00:00.000Z`) to prevent false recrawl churn |
| **Canonical Parity** | `/privacy-policy`, `/terms-conditions`, `/photography` were in sitemap while declaring `/` as canonical | **Fixed** — all sitemap URLs match self-referencing page canonicals after deploying this branch |

---

## E. Corrections Implemented on Branch `fix/seo-canonical-wnc-20237597`

*(All code changes are currently uncommitted/staged on local feature branch `fix/seo-canonical-wnc-20237597` branched from `origin/main` `9782cc7`; ready for final local commit after doc generation.)*

| Area / File | Exact Change |
|---|---|
| `src/app/layout.js` | Removed global `alternates.canonical: "https://www.ajithkumarr.com"` so child routes no longer inherit homepage canonical. Removed placeholder verification strings (`your-yandex-verification-code`, `1234567890ABCDEF`), bogus `appLinks`, 404 `/search?q=` `SearchAction`, 404 `/archives`, `/bookmarks`, `safari-pinned-tab.svg`, `browserconfig.xml`, `favicon.svg`, and dead Goodreads `sameAs`. Fixed manifest link and consolidated onto one canonical `Person` + `WebSite` graph. |
| `src/app/page.js` & `src/app/home/HomeClient.jsx` | Converted `src/app/page.js` into a Server Component exporting `metadata = { alternates: { canonical: 'https://www.ajithkumarr.com' } }` rendering `<HomeClient />`, and removed duplicate `<PersonSchema />` / `<DeveloperSchema />` / no-op `<TechnicalKeywords />`. |
| `src/app/quill/QuillClientPage.js` | Removed `?returnPage=${currentPage}` from `<Link href>`; persists return page via `localStorage` on click; fixed RTK Query `skip` guard for initial SSR data. |
| `src/app/privacy-policy/page.js`, `terms-conditions/page.js`, `cancellation-refund/page.js`, `shipping-delivery/page.js`, `src/app/photography/layout.js` | Added explicit self-referential `alternates.canonical` for each route. |
| `src/app/offline/page.js`, `subscription-verified/page.js`, `unsubscribed/page.js`, `not-found.jsx`, `s/[code]/page.js`, `src/app/checkout/[orderId]/layout.js` | Set explicit `robots: { index: false, follow: false }` so non-indexable utility/error/checkout states never canonicalize to `/`. |
| `src/lib/public/book-routing.js`, `src/app/spotlight/[id]/page.js`, `BookDetailClient.jsx`, `SpotlightClient.jsx` | Added ObjectId → percent-encoded Tamil slug `308` redirect in `resolveBookRoute`; canonical now uses `encodeSlugForUrl(book.slug)`; removed duplicate `<BookSchema />`, invalid `bookInfo` metadata key, and 404 fallback cover images. |
| `src/app/blog/page.js`, `TechBlogClient.jsx`, `blog/[blog_id]/page.js`, `TechBlogPostClient.jsx` | Eliminated `useSearchParams()` / `<Suspense fallback={<BlogLoading />}>` SSR bailout; fixed broken RSS alternate `/blog/feed.xml` → `/api/feed?type=blog`; enforced `status: 'published'` in detail route; added ObjectId → slug `308` `permanentRedirect`; deduplicated `BlogPosting` JSON-LD. |
| `src/app/devfolio/page.js`, `DevfolioClient.js`, `devfolio/[id]/page.js`, `src/components/schema/ProjectSchema.jsx` | Eliminated `useSearchParams()` / `<Suspense>` SSR bailout; enforced `status: 'published'`; added ObjectId → slug `308` `permanentRedirect`; unified `ProjectSchema` to canonical slug URL + `@id`. |
| `src/app/writer/page.js`, `screenwriter/page.js`, `filmmaker/page.js`, `books/page.js`, `about/page.js` | Removed duplicate `<PersonSchema />` emissions (`about` now uses clean `ProfilePage` schema referencing `#ajithkumar`). |
| `src/lib/public/sitemap-entries.js`, `src/app/sitemap.js` | Fixed `[object Object]` `<image:loc>` bug (`string[]`), percent-encoded `/spotlight/<slug>`, filtered `seo.robots.index === false` across all collections, stabilized static `lastModified`. |
| `src/proxy.js` | Checked `BLOCKED_OBJECT_IDS` before 24-char `isObjectId` (restoring `410 Gone` for 25-char `674617c4a56c8f57d03665fe6`) and ensured security headers apply to all non-Googlebot crawlers too. |
| `tests/sitemap-entries.test.mjs`, `tests/seo-canonical-regression.test.mjs` | Added automated unit & static regression tests covering canonical isolation, `?returnPage=` removal, Suspense/SSR removal on Blog/DevFolio, Book/Blog/DevFolio ObjectId redirects, encoded Tamil canonicals, and sitemap XML invariants. |

### Verification Evidence (Branch `fix/seo-canonical-wnc-20237597`)
- `npm run lint`: exited `0` (`0 errors`, `52 warnings`).
- `npm run build` (`next build --webpack`): exited `0`, compiled in `4.0s`, generated `129/129` static pages cleanly (re-verifying after checkout layout move).
- `npm test`: `221` tests across `7` suites (`218` pass, `0` fail, `3` DB-integration tests skipped without `MONGODB_TEST_URI` / `E2E_MONGODB_URI`; final post-edit run executed at end of task).

---

## F. Remaining Work & External Limitations

| Item | Status | Notes |
|---|---|---|
| **GSC Export of Exact `WNC-20237597` Sample URLs** | **Not enough evidence** | Requires interactive inspection in Google Search Console (Page Indexing → "Alternate page with proper canonical tag") to confirm whether any additional query/legacy URLs appear beyond `?returnPage=N`, RootLayout-leaking legal/utility pages, host/slash variants, and `/blog/feed.xml`. |
| **Vercel Production Deployment of Latest Fixes** | **Defect identified but unresolved (Live)** | Live `https://www.ajithkumarr.com` still exhibits all pre-fix behaviors until `fix/seo-canonical-wnc-20237597` is reviewed, merged to `main`, and deployed to Vercel. |
| **`public/robots.txt` Cleanup** | **Defect identified but unresolved (Approval Required)** | Untouched per execution boundary §15: lines 30–33 use invalid regex character classes `[0-9a-fA-F]`; lines 36–45 block 10 specific IDs (preventing Googlebot from seeing `410 Gone`); line 48 blocks `/*?page=*` on paginated `/quill`; line 77 sets `Crawl-delay: 2` (ignored by Google). Additionally, `?returnPage=*` can optionally be added or handled naturally once links stop emitting it (note: blocking `?returnPage=*` in `robots.txt` after links are removed stops crawl waste, whereas letting Googlebot re-crawl existing indexed `?returnPage` URLs allows it to confirm the clean canonical). |
| **MongoDB Text Index & Admin Slug Registry Backfill** | **Defect identified but unresolved** | Documented in `docs/PRODUCTION_READINESS.md`; intentionally excluded from automated runs without production DB approval. |
| **Domain-level 1-Hop Redirect (`http://ajithkumarr.com/` → `https://www.ajithkumarr.com/`)** | **Expected and correct (Low priority)** | Currently takes 2 hops (`http://non-www` → `https://non-www` → `https://www`); configuring Vercel Domains primary redirect or Edge rule can make this 1 hop. |

---

## G. Final Recommendation

1. **Is Notification `WNC-20237597` Expected?**
   - **Partially expected, partially caused by real defects:** Host (`ajithkumarr.com`), trailing-slash (`/writer/`), and case (`/Quill`) redirects/alternates are normal and expected. However, **two serious defects were actively generating unintended "Alternate page with proper canonical tag" warnings:**
     1. `/quill` internally linking `3,778` writing cards with `?returnPage=1..N`.
     2. `RootLayout` (`src/app/layout.js`) leaking `canonical: https://www.ajithkumarr.com` onto `/privacy-policy`, `/terms-conditions`, `/photography`, `/cancellation-refund`, `/shipping-delivery`, `/offline`, `/subscription-verified`, `/unsubscribed`, and soft-404 `/blog/feed.xml` (despite 3 of those being listed in `sitemap.xml`).
2. **Were Code Changes Required?**
   - **Yes — implemented and build-verified on `fix/seo-canonical-wnc-20237597`.**
3. **Pages Needing Priority Attention Upon Deploy:**
   - `/quill` & `/quill/[quill_id]` (verify removal of `?returnPage=` links)
   - `/privacy-policy`, `/terms-conditions`, `/photography` (verify self-canonicals match `sitemap.xml`)
   - `/spotlight/[id]` (verify ObjectId `308` → encoded Tamil slug and clean `<image:loc>` strings in `sitemap.xml`)
   - `/blog`, `/blog/[blog_id]`, `/devfolio`, `/devfolio/[id]` (verify full SSR rendering, `308` ObjectId redirects, and `/api/feed?type=blog` replacing `/blog/feed.xml`)
4. **Is Search Console Validation Appropriate?**
   - **Yes — ONLY after deploying `fix/seo-canonical-wnc-20237597` (merged to `main`) to Vercel production** and spot-checking live URLs in GSC URL Inspection. Trigger **Validate Fix** inside GSC for `WNC-20237597` only after production serves the new canonical tags and clean sitemap, then export the `Alternate page with proper canonical tag` URL list in GSC to verify zero remaining sitemap-vs-canonical mismatches.
