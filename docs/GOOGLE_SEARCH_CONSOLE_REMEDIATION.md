# Google Search Console Remediation & Multi-Engine Discoverability Report

**Property:** `https://www.ajithkumarr.com`  
**Repository:** `ajith2401/portfolio` (`/Users/ajithkumarr/Desktop/portfolio`)  
**Branch:** `fix/seo-canonical-wnc-20237597` (branched from `origin/main` commit `9782cc7`)  
**Related Audit Docs:** [`CANONICALIZATION_AUDIT_WNC-20237597.md`](./CANONICALIZATION_AUDIT_WNC-20237597.md) · [`PORTFOLIO_UI_UX_SEO_AUDIT.md`](./PORTFOLIO_UI_UX_SEO_AUDIT.md)  

---

## Classification Legend

Every finding is classified using the required remediation taxonomy:
1. **Implemented and verified** — Fixed in branch `fix/seo-canonical-wnc-20237597` with automated tests + production build verified.
2. **Implemented but verification incomplete** — Fixed in code/build, but requires live Vercel production deployment or browser/MongoDB runtime verification.
3. **Not implemented** — Deferred due to approval boundary (e.g., `robots.txt` AI/crawler rules, IndexNow deployment, visual UI redesign, production DB migrations).
4. **Expected or intentional exclusion** — Normal canonicalization/noindex behavior (utility pages, query tracking tags, trailing-slash `308`s).
5. **Blocked by external Google or production access** — Requires interactive GSC login, Bing Webmaster Tools, Google Analytics/Vercel logs, or Chrome DevTools MCP (`DevToolsActivePort` missing).

---

## A. Google Notification Analysis (`WNC-20237597`)

| Field | Evidence & Findings |
|---|---|
| **Exact Reported Issue** | `Alternate page with proper canonical tag` (`WNC-20237597`) |
| **Affected URL Count & First Detected Date** | **Blocked by external Google or production access** — GSC UI / Search Console API credentials were unavailable in this environment (Chrome DevTools connection failed: `DevToolsActivePort` missing at `~/Library/Application Support/Google/Chrome/DevToolsActivePort`). |
| **Confirmed Sample Patterns Observed Live** | 1. `/quill/<slug>?returnPage=1` (linked on every card across 315 pages / `3,778` writings in `/quill` SSR HTML).<br>2. `/privacy-policy`, `/terms-conditions`, `/photography` (in `sitemap.xml`, yet declaring `canonical="https://www.ajithkumarr.com"`).<br>3. `/cancellation-refund`, `/shipping-delivery`, `/offline`, `/subscription-verified`, `/unsubscribed` (all declaring `canonical="https://www.ajithkumarr.com"`).<br>4. `/blog/feed.xml` (advertised on `/blog`, resolving to `200 OK` soft-404 with `canonical="https://www.ajithkumarr.com"`).<br>5. `/spotlight/67cdd38a1cf072aef6104ec3` (`200 OK`, `X-Robots-Tag: noindex`, `<meta name="robots" content="index, follow">`, ObjectId self-canonical).<br>6. `/Quill` (`200 OK` uppercase alternate → canonical `/quill`), `/writer/` (`308`), `http://ajithkumarr.com/` (`308` → `308`). |
| **Root Cause** | Combination of `RootLayout` global `alternates.canonical`, `?returnPage=` pagination links inside `QuillClientPage`, missing `308` redirects on legacy ObjectIds (`/spotlight/[id]`, `/blog/[blog_id]`, `/devfolio/[id]`), broken `/blog/feed.xml` link, and older production deploy still live vs `origin/main`. |
| **Severity** | **High** — actively de-indexes legal/photography pages via homepage canonical leakage and dilutes Googlebot crawl budget across `3,778+` `?returnPage=N` URLs. |
| **Confirmed vs. Unconfirmed** | **Confirmed live** via direct HTTP & HTML probes (`docs/audit/portfolio/live-http-audit.json`); exact GSC row count remains **Blocked by external Google or production access**. |

---

## B. Sitemap Audit (`https://www.ajithkumarr.com/sitemap.xml`)

| Check | Live Production Finding | Remediation Status |
|---|---|---|
| **Endpoint & HTTP Status** | `https://www.ajithkumarr.com/sitemap.xml` → `200 OK` | **Implemented and verified** |
| **Total URL Count** | `3,808` URLs (`/` 1, `/writer` 1, `/screenwriter` 1, `/filmmaker` 1, `/books` 1, `/about` 1, `/quill` 3,779, `/spotlight` 6, `/devfolio` 7, `/blog` 7, `/photography` 1, `/privacy-policy` 1, `/terms-conditions` 1) | **Implemented and verified** |
| **Published / Unpublished & `noindex` Filtering** | Live `/api/writings` returns `3,778` published writings (`sitemap.xml` has `3,778` writing items + `/quill` index). However, `sitemap.js` did not filter `seo.robots.index === false` on `Book`, `TechBlog`, or `Project`. | **Implemented and verified** — `bookSitemapEntry`, `blogSitemapEntry`, and `projectSitemapEntry` enforce `status === 'published'` and `seo?.robots?.index !== false`. |
| **Image Sitemap XML Defect (`[object Object]`)** | **Confirmed critical defect live:** `11` of `3,787` `<image:loc>` elements in production `sitemap.xml` contain literal `[object Object]` (on `/blog/*` and `/spotlight/*`) because `sitemap.js` passed `{ url, title, caption }` objects instead of URL strings to Next.js `images`. | **Implemented and verified** — `src/lib/public/sitemap-entries.js` normalizes all sitemap `images` entries to valid `string[]` HTTP(S) URLs, covered by `tests/sitemap-entries.test.mjs`. |
| **Tamil Unicode URL Validation** | Live `/quill/<slug>` entries are properly percent-encoded (`%E0%AE%...`); `/spotlight/<slug>` entries are emitted as **raw unencoded Tamil characters** in `<loc>`. | **Implemented and verified** — `bookSitemapEntry` applies `encodeSlugForUrl(slug)`. |
| **`lastmod` Accuracy** | Live static routes (`/` through `/terms-conditions`) emit current request timestamp (`new Date()`), signaling artificial edits on every crawl. | **Implemented and verified** — replaced with static `STATIC_ROUTE_LASTMOD` (`2025-11-01T00:00:00.000Z`). |
| **Search Console Processing Status** | Inaccessible without live GSC session. | **Blocked by external Google or production access** |

---

## C. `robots.txt` & Canonical Audit (Execution Boundary Enforced)

> **Policy Boundary:** Per `SEO_AEO_PROMPT.md` §15, `public/robots.txt` has **not** been modified in this phase; findings below await explicit owner approval before editing.

### C.1 Discovered `robots.txt` Defects & Conflicts

| Line(s) | Current Rule | Conflict / Problem | Classification |
|---|---|---|---|
| `30–33` | `Disallow: /blog/[0-9a-fA-F]...` (24× bracket ranges) | **Invalid `robots.txt` syntax:** Standard `robots.txt` / Googlebot supports `*` and `$` only, **not** regex character classes `[0-9a-fA-F]`. These 4 rules are dead no-ops. | **Not implemented** (awaits approval to remove dead rules; replaced cleanly by `308` redirects + `X-Robots-Tag: noindex`). |
| `36–45` | `Disallow: /quill/674617c2a56c8f57d03659b4` (+ 9 specific GSC IDs, including 25-char `674617c4a56c8f57d03665fe6`) | **Conflicts with `410 Gone`:** `src/proxy.js` returns `410 Gone` for these IDs, but `Disallow` prevents Googlebot from re-crawling them to drop them as `410`. | **Not implemented** (recommend removing `Disallow` once ready so Googlebot observes `410 Gone`). |
| `48` | `Disallow: /*?page=*` | **Conflicts with pagination crawlability:** If paginated `/quill?page=N` pages ever need discovery for deep archive writings (`3,778` items), disallowing `?page=` blocks crawler traversal via pagination (though `sitemap.xml` covers all items directly). Needs deliberate choice: keep blocked (rely on sitemap) or allow `?page=*` with self-canonical pagination. | **Not implemented** |
| `77, 107, 113` | `Crawl-delay: 2` (`*`), `1` (`Bingbot`, `Slurp`) | Googlebot ignores `Crawl-delay`; Bingbot respects `1s`, though Next.js/Vercel ISR doesn't need throttling at low traffic. | **Expected or intentional exclusion** |
| `20` | `Disallow: /checkout/` | Matches actual route `/checkout/[orderId]`; reinforced via `src/app/checkout/[orderId]/layout.js` (`noindex, nofollow`). | **Implemented and verified** |

### C.2 Canonical & Redirect Audit Summary

- **Redirect Chains Verified:**
  - `http://ajithkumarr.com/` → `308` → `https://ajithkumarr.com/` → `308` → `https://www.ajithkumarr.com/` (2 hops — functional; optionally reducible to 1 hop at Vercel DNS/edge). **Expected or intentional exclusion**
  - `/writer/`, `/quill/`, `/blog/`, `/books/`, `/devfolio/`, `/about/`, `/spotlight/` → `308` → non-trailing-slash path. **Expected or intentional exclusion**
  - `/spotlight/<objectId>`, `/blog/<objectId>`, `/devfolio/<objectId>` → updated in branch to issue `308` `permanentRedirect` to canonical encoded slug when a slug exists (`200` with `noindex` fallback only when no slug exists). **Implemented and verified**
- **RootLayout Canonical Leakage Eliminated:** Static/legal/photography/offline/404 routes now emit either self-canonicals (`/privacy-policy`, `/terms-conditions`, `/cancellation-refund`, `/shipping-delivery`, `/photography`) or `noindex, nofollow` (`/offline`, `/subscription-verified`, `/unsubscribed`, `/not-found`, `/s/[code]`, `/checkout/[orderId]`). **Implemented and verified**

---

## D. Dynamic SEO, AEO, GEO & Multi-Engine Discoverability Report

### D.1 Server-Side Rendering & Metadata Crawlability

| Route | Live Production Defect | Branch Remediation | Classification |
|---|---|---|---|
| `/blog` | SSR HTML contained `Technical Blog - Loading...` (4×) and `<h1>Technical Blog - Loading...</h1>` before content because `TechBlogClient` called `useSearchParams()` inside `<Suspense fallback={<BlogLoading />}>`. Also linked broken RSS `/blog/feed.xml`. | Removed `useSearchParams()` and `<Suspense>` bailout; `TechBlogClient` reads initial `?category` safely after mount while server renders real `<h1>` and initial blog posts. Fixed RSS `<link rel="alternate">` → `/api/feed?type=blog`. | **Implemented and verified** |
| `/devfolio` | SSR HTML returned `<h1>` = `[]` (`0` headings and `0` project cards rendered in initial HTML) due to `useSearchParams()` + `<Suspense>`. | Removed `useSearchParams()` / `<Suspense>` bailout; server renders full `<h1>` and initial projects in HTML. | **Implemented and verified** |
| `/blog/[blog_id]` & `/devfolio/[id]` | Live production lacked `status: 'published'` guard (fixed cleanly in branch alongside ObjectId → slug `308`). | Added `status: 'published'` filter, `308` `permanentRedirect`, and verified `notFound()` behavior for nonexistent slugs. | **Implemented and verified** |
| `/books` (`src/app/books/page.js`) | Fetches `dbBooks` from MongoDB, ignores it (`void dbBooks`), and renders a stale hardcoded 5-book JavaScript array (unlike `/spotlight`). | Documented for Phase 2 content unification; kept untouched in SEO canonical pass to avoid unintended UI layout drift. | **Not implemented** |
| Broken Root Metadata Assets | Live `404` for `/search?q=test`, `/safari-pinned-tab.svg`, `/browserconfig.xml`, `/favicon.svg`, `/images/fallback-cover.jpg`, and `https://www.goodreads.com/author/show/ajithkumarr`. | Removed all 404 references from `layout.js` (`SearchAction`, fake `appLinks`, bogus Yandex/Facebook verification placeholders) and replaced `/images/fallback-*.jpg` with `/placeholder.jpg`. | **Implemented and verified** |

### D.2 Structured Data & Entity Architecture (`Ajithkumar R.`)

- **Before (Live Production):** `/` emitted **3 separate `Person` schemas** (`layout.js`, `page.js` inline `<PersonSchema />`, plus `<DeveloperSchema />`) and invalid `SearchAction` (`/search?q=`); `/writer`, `/screenwriter`, `/filmmaker`, `/books`, `/about`, `/quill`, `/blog`, `/devfolio` duplicated `Person` again; `/blog/[slug]` emitted **2 `BlogPosting` schemas** (one with ObjectId `_id` and mismatched URLs); `/spotlight/[id]` duplicated `Book` schema (`generateMetadata` invalid key + `<BookSchema />`).
- **After (Branch `fix/seo-canonical-wnc-20237597`):**
  - Single authoritative global `Person` (`@id: https://www.ajithkumarr.com/#ajithkumar`) + `WebSite` in `src/app/layout.js`, enriched with `disambiguatingDescription`, occupations (`Tamil Poet & Writer`, `Screenwriter & Filmmaker`, `Full Stack Software Developer`), `worksFor`, and verified `sameAs` links (`linkedin.com/in/ajithkumarr`, `github.com/ajith2401`, `instagram.com/ajith.k.r_`, `x.com/Ajithk_R`).
  - `/about` emits `ProfilePage` referencing `#ajithkumar`.
  - `/spotlight/[id]`, `/blog/[blog_id]`, and `/devfolio/[id]` each emit single deduplicated `Book` / `BlogPosting` / `SoftwareApplication` + 3-level `BreadcrumbList` referencing `#ajithkumar` via `safeJsonLd`.
- **Classification:** **Implemented and verified**

### D.3 Tamil-Language SEO, AEO & GEO Evaluation

- **Unicode URL Preservation:** Tamil slugs (`/quill/<percent-encoded-tamil>`, `/spotlight/<percent-encoded-tamil>`) are preserved; never forced into lossy English transliteration. Full Tamil poem text is server-rendered directly into `.reader` HTML and serialized cleanly for both search engines and answer engines. **Implemented and verified**
- **Disambiguation & Naming Consistency:** Author naming varies across pages between `"Ajithkumar R."`, `"Ajithkumar R"`, and `"Ajith Kumar"` (seen in `screenwriter` / `filmmaker` / legacy metadata). Standardized canonical entity `name` to `"Ajithkumar R."` with `alternateName: ["Ajithkumar R", "Ajith Kumar", "அஜித்குமார் இரா"]` in global `Person` schema; visible copy alignment recommended in [`PORTFOLIO_UI_UX_SEO_AUDIT.md`](./PORTFOLIO_UI_UX_SEO_AUDIT.md).
- **Bilingual Bridge Metadata (Recommendation):** Individual `/quill/[slug]` Tamil works have minimal English context (auto-generated description only). Adding optional concise English synopsis/theme notes (without overwriting original Tamil metadata or UI purity) would strengthen cross-lingual AEO/GEO retrieval. **Not implemented** (editorial/content enhancement).

### D.4 AI Search, Crawler Policy Matrix & Governance (`robots.txt` Unmodified)

> Verified directly from `public/robots.txt` lines 1–183. Changes to `public/robots.txt` require explicit owner approval (§15). Note: Vercel / host-level WAF rules and server logs require Vercel Dashboard access (**Blocked by external Google or production access**).

| Crawler | Operator / Purpose | Current Policy (`public/robots.txt`) | Recommended Policy | Auth / Verification Method |
|---|---|---|---|---|
| `Googlebot` / `Googlebot-Image` | Google Search indexing & Images | Explicit `Allow: /` + `Disallow: /api/` | Keep **Allowed**; remove broken `[0-9a-fA-F]` regex & stale GSC `Disallow` IDs after `410` deploy | Reverse DNS (`*.googlebot.com` / `*.google.com`) + official Google IP JSON |
| `Bingbot` / `Slurp` | Bing & Yahoo Search | `Allow: /`, `Disallow: /api/`, `Crawl-delay: 1` | Keep **Allowed** (consider removing `Crawl-delay` or reviewing if needed) | Reverse DNS (`*.search.msn.com`) + Bing published IP ranges |
| `Google-Extended` | Google Gemini training & grounding opt-in/out | **Allowed** (`Allow: /` lines 157–159) | **Owner decision required** (separate search from Gemini model-training permission) | Reverse DNS / Google official crawler doc |
| `OAI-SearchBot` | OpenAI ChatGPT Search index discovery | **Allowed** (lines 133–135) | Keep **Allowed** for AI search visibility | Official OpenAI `searchbot.json` IP ranges |
| `ChatGPT-User` | OpenAI user-triggered live browsing | **Allowed** (lines 137–139) | Keep **Allowed** | Official OpenAI `chatgpt-user.json` IP ranges |
| `GPTBot` | OpenAI foundation model training crawler | **Allowed** (lines 129–131) | **Owner decision required** — currently grants training access; keep only if intended | Official OpenAI `gptbot.json` IP ranges |
| `Claude-SearchBot` | Anthropic Claude web search indexing | Not explicitly listed (inherits `User-agent: *` → Allowed) | Add explicit `Allow: /`, `Disallow: /api/` | Official Anthropic crawler IP / documentation |
| `Claude-User` | Anthropic user-triggered link fetch | Not explicitly listed (inherits `*` → Allowed) | Add explicit `Allow: /`, `Disallow: /api/` | Official Anthropic crawler documentation |
| `ClaudeBot` / `Claude-Web` / `anthropic-ai` | Anthropic model training / legacy bots | **Allowed** (lines 141–151) | **Owner decision required** — training permission decision | Official Anthropic crawler documentation |
| `PerplexityBot` | Perplexity search indexing | **Allowed** (lines 153–155) | Keep **Allowed** for Perplexity citations | Official Perplexity published IP list |
| `Perplexity-User` | Perplexity user-triggered live retrieval | Not explicitly listed (inherits `*` → Allowed) | Add explicit `Allow: /`, `Disallow: /api/` | Official Perplexity IP / user-fetch headers |
| `Applebot` | Siri / Spotlight / Apple Search | Inherits `*` → Allowed | Keep **Allowed** | Reverse DNS (`*.applebot.apple.com`) |
| `Applebot-Extended` | Apple Intelligence model training | **Allowed** (lines 161–163) | **Owner decision required** — training permission decision | Reverse DNS / Applebot docs |
| `Amazonbot` | Amazon / Alexa search & training | **Allowed** (lines 165–167) | **Owner decision required** | Reverse DNS / Amazonbot docs |
| `DuckDuckBot` / Brave / `CCBot` | DuckDuckGo, Brave Search, Common Crawl | Inherit `*` → Allowed (including `CCBot`!) | Keep `DuckDuckBot` allowed; **decide explicitly on `CCBot`** (Common Crawl dataset feeds broad model training) | Official DuckDuckGo / Brave / Common Crawl verification |
| `AhrefsBot`, `MJ12bot`, `DotBot`, `BLEXBot` | Aggressive third-party SEO scrapers | Explicitly `Disallow: /` | Keep **Disallowed** | — |

### D.5 Search Opportunity Matrix

| Content Type | Traditional SEO | AEO / GEO | Image Discovery | Video Discovery | Current Readiness Note |
|---|---|---|---|---|---|
| **Homepage (`/`)** | High | High | Medium | Low | Fixed to single `Person` + `WebSite` entity (`index, follow`). |
| **Writer Profile (`/writer`)** | High | High | Medium | Low | Strong topical depth; needs copy deduplication & updated `3,778` count. |
| **Tamil Poems (`/quill/[slug]`)** | High | High | Medium (`opengraph-image`) | Medium (when **Poem Motion Studio** exports ship) | Canonical URLs & SSR fixed; add canonical link-back metadata on future video exports. |
| **Tamil Books (`/books`, `/spotlight/[slug]`)** | High | High | **High** (covers) | Medium | Fixed ObjectId `308` + sitemap image URLs + Tamil slug encoding; sync `/books` from DB. |
| **Stories & Essays (`/quill`)** | High | High | Medium | Low | Removed `?returnPage=` crawl trap; improve 3-word excerpt truncation. |
| **Screenwriting (`/screenwriter`)** | High | High | Medium | High when trailers/pitch reels exist | Strong conceptual page; currently relies on static claims without media/script samples. |
| **Filmmaking Projects (`/filmmaker`)** | High | High | High (stills) | High | Eligible for `VideoObject` only when genuine hosted/YouTube videos exist. |
| **DevFolio (`/devfolio`, `/devfolio/[id]`)** | High | High | Medium | Low | SSR bailout fixed; `SoftwareApplication` schema clean; add architecture screenshots. |
| **Technical Blog (`/blog`, `/blog/[blog_id]`)** | High | High | Medium | Medium (if tutorials embed video) | Fixed SSR loading bailout, broken RSS URL, sitemap `[object Object]`, duplicate schema. |

### D.6 IndexNow Evaluation

- **Assessment:** IndexNow (`api.indexnow.org/indexnow`) is worth adding **after** this canonicalization release stabilizes, specifically triggered on publish / unpublish / slug-change webhooks (`POST /api/revalidate` or Admin publish hook) rather than autosaves.
- **Guardrails Required:** Submit only canonical `https://www.ajithkumarr.com/...` URLs (never drafts, ObjectIds, `?returnPage`, or `/checkout/`), store verification key securely in `/public/<key>.txt`, make submissions non-blocking (`try/catch` with timeout) and idempotent. Remember: IndexNow notifies Bing/Yandex/participating engines — **Google does not participate in IndexNow**.
- **Classification:** **Not implemented** (recommended post-release Phase 2 enhancement).

### D.7 Multi-Engine Measurement Baseline (Prompt Set & Logging Rules)

- Track citations separately across **Google** (GSC Performance + Page Indexing + Sitemaps), **Bing** (Bing Webmaster Tools + IndexNow + AI Performance), and answer engines (**ChatGPT Search, Perplexity, Claude Search, Gemini, Copilot**) using factual prompts:
  1. `"Who is Ajithkumar R. Tamil writer?"`
  2. `"Where can I read Ajithkumar R.'s Tamil poems online?"`
  3. `"What Tamil poetry books has Ajithkumar R. published?"`
  4. `"What software projects or AI tools has Ajithkumar R. built?"`
  5. `"Has Ajithkumar R. written technical articles on Next.js or WhatsApp bots?"`
- Distinguish verified bot IPs / rDNS hits from spoofed `User-Agent` strings and human link clicks; do not treat `llms.txt` as a ranking factor or rely on a single sample query as proof of visibility.

---

## E. Fixes Implemented & Verification Evidence

- **Starting Reference:** `origin/main` commit `9782cc7` (`feat(public): render rich-editor (tiptap) bodies for Tech Blog and Projects, legacy Markdown still supported`); local `main` at `7f763c8`.
- **Feature Branch:** `fix/seo-canonical-wnc-20237597` (local commit created at completion of this remediation audit; **not pushed or deployed**).
- **Files Modified / Added:**
  - Canonical & Metadata Hygiene: `src/app/layout.js`, `src/app/page.js`, `src/app/home/HomeClient.jsx`, `src/app/privacy-policy/page.js`, `src/app/terms-conditions/page.js`, `src/app/cancellation-refund/page.js`, `src/app/shipping-delivery/page.js`, `src/app/photography/layout.js`, `src/app/offline/page.js`, `src/app/subscription-verified/page.js`, `src/app/unsubscribed/page.js`, `src/app/not-found.jsx`, `src/app/s/[code]/page.js`, `src/app/checkout/[orderId]/layout.js`
  - SSR Crawlability, Routing & Schema Consolidation: `src/app/quill/QuillClientPage.js`, `src/app/spotlight/[id]/page.js`, `src/app/spotlight/[id]/BookDetailClient.jsx`, `src/app/spotlight/SpotlightClient.jsx`, `src/lib/public/book-routing.js`, `src/app/blog/page.js`, `src/app/blog/TechBlogClient.jsx`, `src/app/blog/[blog_id]/page.js`, `src/app/blog/[blog_id]/TechBlogPostClient.jsx`, `src/app/devfolio/page.js`, `src/app/devfolio/DevfolioClient.js`, `src/app/devfolio/[id]/page.js`, `src/components/schema/ProjectSchema.jsx`, `src/app/writer/page.js`, `src/app/screenwriter/page.js`, `src/app/filmmaker/page.js`, `src/app/books/page.js`, `src/app/about/page.js`
  - Sitemap & Security Proxy: `src/lib/public/sitemap-entries.js`, `src/app/sitemap.js`, `src/proxy.js`
  - Regression Tests: `tests/sitemap-entries.test.mjs`, `tests/seo-canonical-regression.test.mjs`
- **Verification Results:**
  - `npm test`: `221` tests (`7` suites) — `218` pass, `0` fail, `3` DB integration tests skipped (`MONGODB_TEST_URI` / `E2E_MONGODB_URI` unset); re-run after final edits.
  - `npm run lint`: exited `0` (`0` errors, `52` pre-existing hook/img warnings).
  - `npm run build` (`next build --webpack`): exited `0`, compiled in `4.0s`, `129/129` static routes generated cleanly (re-run cleanly after final checkout layout fix).

---

## F. Outstanding Issues

1. **Production Deployment Pending:** All code fixes live on `fix/seo-canonical-wnc-20237597` and are **Implemented but verification incomplete** on live `https://www.ajithkumarr.com` until deployed to Vercel.
2. **External Console Access:** GSC Notification `WNC-20237597` exact affected URL export, Bing Webmaster Tools telemetry, and Vercel WAF/edge server logs are **Blocked by external Google or production access**.
3. **Approval-Gated Items:**
   - `public/robots.txt` regex removal, GSC `410` URL unblock, and AI training bot policy confirmations (`GPTBot`, `Google-Extended`, `ClaudeBot`, `Applebot-Extended`, `CCBot`).
   - Production Atlas text-index recreation and Portfolio Admin slug-registry backfill (`docs/PRODUCTION_READINESS.md`).
   - `/books` page unification with MongoDB + UI/UX redesign (`docs/PORTFOLIO_UI_UX_SEO_AUDIT.md`).

---

## G. Deployment Order & GSC Validation Plan

1. **Merge & Deploy Code (`fix/seo-canonical-wnc-20237597` → `main` → Vercel):**
   - Review commit diff on `fix/seo-canonical-wnc-20237597`, merge cleanly into `main`, push to `origin/main`, and verify Vercel production build succeeds.
2. **Post-Deploy Live Smoke Verification:**
   - Verify `https://www.ajithkumarr.com/sitemap.xml` returns `0` `[object Object]` occurrences and percent-encoded `/spotlight/%E0%AE%...` URLs.
   - Verify `/blog` and `/devfolio` SSR HTML have zero `"Technical Blog - Loading..."` strings and render real `<h1>` headings + cards.
   - Verify `/privacy-policy`, `/terms-conditions`, `/photography` each return self-referential `<link rel="canonical">`.
   - Verify `/quill` HTML contains zero `?returnPage=` links.
   - Verify `/spotlight/67cdd38a1cf072aef6104ec3` issues `308` to its encoded Tamil slug and `/quill/674617c4a56c8f57d03665fe6` returns `410`.
3. **Owner-Approved `robots.txt` Follow-up (Optional PR):**
   - Remove invalid `[0-9a-fA-F]` regex lines (`30–33`) and the 10 legacy GSC IDs (`36–45`) once `410` is verified live, and confirm AI training vs. AI search policy with the owner.
4. **Google Search Console Actions (In Order):**
   - Re-submit `https://www.ajithkumarr.com/sitemap.xml` under **Indexing → Sitemaps** and confirm `Success` (`3,800+` discovered URLs).
   - Inspect updated priority URLs via **URL Inspection → Test Live URL**: `/`, `/privacy-policy`, `/photography`, `/blog`, `/devfolio`, a Tamil `/quill/<slug>`, and a Tamil `/spotlight/<slug>`.
   - Export affected URLs under **Indexing → Pages → "Alternate page with proper canonical tag"**, confirm remaining entries are only intentional alternates (`http`, non-`www`, trailing slash, UTM), and click **Validate Fix** for notification `WNC-20237597`.
   - Monitor over **14–28 days** (plus Bing Webmaster Tools sitemap sync) for drop in `?returnPage=` / legal-page alternate counts and normalization of image indexing (`<image:loc>` fix).
