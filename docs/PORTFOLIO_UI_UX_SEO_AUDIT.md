# AjithkumarR.com — Complete Portfolio, UI/UX, Readability, SEO, AEO & Engineering Audit

**Website Audited:** `https://www.ajithkumarr.com/`  
**Repository:** `ajith2401/portfolio` (`/Users/ajithkumarr/Desktop/portfolio`)  
**Audited Baseline:** `origin/main` (`9782cc7`), local `main` (`7f763c8`), remediation branch `fix/seo-canonical-wnc-20237597`  
**Audit Date:** 2026-11-26  
**Related SEO/GSC Docs:** [`CANONICALIZATION_AUDIT_WNC-20237597.md`](./CANONICALIZATION_AUDIT_WNC-20237597.md) · [`GOOGLE_SEARCH_CONSOLE_REMEDIATION.md`](./GOOGLE_SEARCH_CONSOLE_REMEDIATION.md)  

> **Rule Followed:** No visual or UI redesign was implemented during this audit. Only narrowly scoped SEO, canonicalization, SSR-crawlability, sitemap, and `410`/security regressions fixes were applied on feature branch `fix/seo-canonical-wnc-20237597` per `SEO_AEO_PROMPT.md`.

---

## A. Executive Assessment

Ajithkumar R.'s website possesses **extraordinary original creative substance** — `3,778` published Tamil literary works in `/quill`, `5` published Tamil poetry books, engineering projects in `/devfolio`, and technical articles in `/blog` backed by a Next.js `16.4.6` App Router + MongoDB Atlas architecture (`src/lib/content-contract/` shared with `Portfolio Admin`).

However, from a product design, editorial typography, brand coherence, and search engineering standpoint, **the live platform currently operates like three disconnected micro-sites forced under competing global CSS rules:**

1. **Identity & Visual System Split:** `src/app/layout.js` injects an inline lavender radial-gradient style block, `src/app/globals.css` enforces an aggressive global override (`* { color: var(--text-primary) !important; }`) that destroys subtle color hierarchy and monochrome contrast tokens, and `/photography` operates an unlinked e-commerce print storefront with Razorpay checkout while site-wide `/privacy-policy` and `/terms-conditions` identify the entire site as `"Photography Services"`.
2. **Stale & Contradictory Factual Claims:** The homepage and `/writer` advertise `"600+ Tamil poems, stories & essays"`, whereas live `/api/writings` serves **`3,778` published works** (`3,779` URLs under `/quill` in `sitemap.xml`). Meanwhile, `/books` fetches `dbBooks` from MongoDB and immediately discards it in favor of a hardcoded 5-book array.
3. **Production Deployment Lag & Critical SEO Defects:** On live production (`https://www.ajithkumarr.com`), `RootLayout` leaked `canonical="https://www.ajithkumarr.com"` to legal/photography/utility pages, `/quill` emitted `?returnPage=N` on `3,778` writing links (`WNC-20237597` primary trigger), `/blog` SSR rendered `Technical Blog - Loading...`, `/devfolio` SSR rendered empty `<h1>`, and `sitemap.xml` emitted `11` `<image:loc>[object Object]</image:loc>` tags. **(All of these technical SEO defects are now fixed on `fix/seo-canonical-wnc-20237597`.)**
4. **Tamil Reading Typography Deficit:** `/quill` card previews truncate Tamil poems to **3 words** (`truncateBody` in `QuillClientPage.js`), `/globals.css` declares `font-family: 'Inter'` on `body` without actually loading `Inter` in `layout.js`, and Tamil fonts load via heavy unsubsetted static `.ttf` files (`/fonts/NotoSansTamil-Regular.ttf` and `/fonts/Noto Sans Tamil Bold.ttf`, with a space in the filename!).

---

## B. Complete Discovered Route Inventory

Discovered via `src/app/` App Router inspection, `next build` route table (`129` static paths), and `https://www.ajithkumarr.com/sitemap.xml` (`3,808` URLs):

### Public Content & Identity Routes
| Route | Rendering Type (`next build`) | Purpose | Live Sitemap Count |
|---|---|---|---|
| `/` | `○ Static` (Server `page.js` + `HomeClient.jsx`) | Multi-identity portfolio landing page | 1 |
| `/writer` | `○ Static` | Tamil writer, poet & lyricist profile + FAQ | 1 |
| `/screenwriter` | `○ Static` | Screenwriter & story pitches/portfolio + FAQ | 1 |
| `/filmmaker` | `○ Static` | Independent filmmaker profile + FAQ | 1 |
| `/books` | `○ Static` (`revalidate: 3600`) | Published Tamil poetry books showcase (hardcoded 5 items) | 1 |
| `/about` | `○ Static` | Biographical narrative, engineering + literary synthesis | 1 |
| `/quill` | `ƒ Dynamic` | Tamil & English literary archive index (`3,778` items, paginated 12/page) | 1 index |
| `/quill/[quill_id]` | `● SSG + Dynamic` (`98` prerendered + ISR) | Individual poem/story/essay reader with Tiptap/Markdown + `.reader` preferences | 3,778 |
| `/quill/[quill_id]/opengraph-image` | `ƒ Dynamic` (Node.js `@napi-rs/canvas`) | Branded Tamil OG card generator | 0 |
| `/spotlight` | `○ Static` | Dynamic book showcase index (from `Book` model) | 1 index |
| `/spotlight/[id]` | `ƒ Dynamic` | Individual book detail + external purchase links + ratings | 5 books |
| `/devfolio` | `○ Static` | Software engineering & AI projects showcase | 1 index |
| `/devfolio/[id]` | `ƒ Dynamic` | Project detail page (Tiptap/Markdown) | 6 projects |
| `/blog` | `ƒ Dynamic` | Technical engineering blog listing | 1 index |
| `/blog/[blog_id]` | `ƒ Dynamic` | Technical blog post reader | 6 posts |
| `/photography` | `○ Static` | Photography print storefront (unlinked in main Navbar!) | 1 |
| `/photography/[slug]` | `ƒ Dynamic` | Print purchase page (`Photography` e-commerce) | 0 |

### Legal, Utility & Transactional Routes (`noindex` or Self-Canonical)
| Route | Purpose | Indexability State (`fix/seo-canonical-wnc-20237597`) |
|---|---|---|
| `/privacy-policy` | Legal policy (currently photography/storefront copy) | Self-canonical, in sitemap |
| `/terms-conditions` | Terms of service | Self-canonical, in sitemap |
| `/cancellation-refund` | Storefront cancellation & refund policy | Self-canonical, excluded from sitemap |
| `/shipping-delivery` | Storefront shipping policy | Self-canonical, excluded from sitemap |
| `/checkout/[orderId]` | Razorpay print order checkout (`'use client'`) | `noindex, nofollow`, disallowed in `robots.txt` |
| `/s/[code]` | Short URL redirector (`ShortUrl` model) | `noindex, nofollow` |
| `/subscription-verified`, `/unsubscribed`, `/offline` | Newsletter & PWA service worker utility views | `noindex, nofollow` |
| `/_not-found` (`not-found.jsx`), `/icon` (`icon.js`), `/sitemap.xml` | System Next.js App Router endpoints | Proper `404`/`noindex` or system MIME |

### API Routes (`/api/*`, all `X-Robots-Tag: noindex, nofollow` via `next.config.mjs`)
`/api/writings`, `/api/writings/[id]`, `/api/writings/[id]/comments|rate|related`, `/api/books`, `/api/books/[id]`, `/api/books/[id]/related`, `/api/tech-blog`, `/api/tech-blog/[id]`, `/api/tech-blog/[id]/comments|rate|related`, `/api/tech-blog/category/[category]`, `/api/projects`, `/api/projects/[id]`, `/api/projects/[id]/related`, `/api/photography`, `/api/photography/[slug]`, `/api/orders`, `/api/orders/[id]`, `/api/orders/[id]/updatePayment`, `/api/razorpay`, `/api/razorpay/verify`, `/api/otp/send-email`, `/api/otp/send-sms`, `/api/search`, `/api/short-url`, `/api/category/[slug]`, `/api/comments`, `/api/comments/[parentModel]/[parentId]`, `/api/contact`, `/api/subscribe`, `/api/revalidate`, `/api/rss`, `/api/feed`, `/api/og`.

### External Destinations Referenced in Code
- `https://certprep.ajithkumarr.com/` (Claude Cert Prep interactive tool, referenced in DevFolio/Footer — live availability not verified in headless check).
- `https://www.goodreads.com/author/show/ajithkumarr` — **Confirmed `404` / broken profile link** removed from `layout.js` `sameAs` on the fix branch.
- `https://www.linkedin.com/in/ajithkumarr` vs. legacy unused `src/app/home/Hero.js` linking `ajithkumar-r-85b72016a` (author identity link drift in dead file).
- `https://www.instagram.com/ajith.k.r_`, `https://github.com/ajith2401`, `https://x.com/Ajithk_R`.
- Book purchase links stored per `Book` record (Amazon/NotionPress/Flipkart via `Spotlight` / `/books`).

---

## C. Live Browser & HTTP Audit Findings (Scope & Limitations)

- **Chrome DevTools Visual Browser Session — Unavailable:** Even after `chrome://inspect/#remote-debugging` (`127.0.0.1:9222`) was enabled by the user, the `chrome_devtools` MCP connector repeatedly failed with `Could not find DevToolsActivePort for chrome at /Users/ajithkumarr/Library/Application Support/Google/Chrome/DevToolsActivePort` and `Unexpected server response: 404`.
- **Consequence (Honesty Statement):** Multi-viewport visual screenshots (`1920x1080`, `1440x900`, `1366x768`, `1024x768`, `820x1180`, `390x844`, `360x800`), live DOM bounding-box overflow checks, live click interactions, computed `getComputedStyle` font checks, and Google Search Console UI screenshots were **not executed in Chrome**. No visual measurements or Lighthouse scores have been fabricated.
- **Live HTTP, Header, HTML & Sitemap Verification — Completed:** All public routes on `https://www.ajithkumarr.com/` were directly probed over HTTPS (`docs/audit/portfolio/live-http-audit.json`), both with browser User-Agent and Googlebot User-Agent, revealing concrete confirmed live defects across SSR HTML, headers, canonicals, JSON-LD, 404 assets, and XML sitemaps.

---

## D. Page-by-Page UX, UI & Design Critique (Source + Live HTML Analysis)

1. **Navigation (`src/components/layout/Navbar.js` & `Footer.js`):**
   - **11 top-level destinations** (`Home`, `Writer`, `Screenwriter`, `Filmmaker`, `Books`, `Quill`, `DevFolio`, `Blog`, `About`, `Contact`, `Subscribe`) create horizontal crowding at laptop widths (`1024px–1366px`) and split a single personal brand into too many peer tabs without grouping (Creative Works vs. Engineering vs. Connect).
   - **Missing & Dead Destinations:** `/spotlight` and `/photography` are indexed/sitemapped yet absent from primary navigation; conversely, `Subscribe` triggers a modal while top-level visual weight treats a utility action like a flagship section.
2. **Homepage (`src/app/home/HomeClient.jsx` + `src/app/layout.js` + `globals.css`):**
   - **CSS Cascade War:** `layout.js` sets an inline lavender radial background that fights Tailwind/theme variables (`#fafafa` / `#0a0a0a`), while `globals.css` uses `* { color: var(--text-primary) !important; }`. Because `!important` applies to `*`, intentional muted helper text (`text-gray-500`, `text-slate-400`), badges, accent buttons, and secondary captions risk losing color differentiation or contrast against colored backgrounds in dark/light mode.
   - **Hero & Identity Hierarchy:** Attempts to pitch Poet, Writer, Screenwriter, Filmmaker, and Software Developer simultaneously with repeated FAQ/disambiguation copy also duplicated verbatim on `/writer`, `/screenwriter`, `/filmmaker`, `/books`, and `/about`.
3. **Writer, Screenwriter, Filmmaker & Books (`/writer`, `/screenwriter`, `/filmmaker`, `/books`):**
   - High copy overlap (`"who is Ajithkumar R."` disambiguation repeated as visible SEO copy rather than authentic craft storytelling).
   - `/screenwriter` and `/filmmaker` lack visual proof (loglines, pitch deck cards, stills galleries, watchable video embeds) and currently read as static brochure prose.
   - `/books` renders hardcoded book metadata even though MongoDB already holds live `Book` documents powers `/spotlight` — causing two competing book showcase paths (`/books` vs. `/spotlight`).
4. **Quill (`/quill` & `/quill/[quill_id]`):**
   - **3-Word Excerpt Defect:** `QuillClientPage.js` calls `truncateBody(body, 3)` — slicing Tamil poems and prose down to 3 words per card! That strips rhythm, meaning, and emotional hook before a reader clicks.
   - **Reader Shell (`ReaderShell.jsx`):** Dedicated `.reader` styling with font controls (`reader-fonts.js`) is conceptually strong for long-form literary reading, **but** depends on local `.ttf` files (`Noto Sans Tamil`) and competes with `* { color: ... !important }` when theme overrides run.
5. **DevFolio (`/devfolio` & `/devfolio/[id]`) & Technical Blog (`/blog` & `/blog/[blog_id]`):**
   - Live production suffered SSR `<Suspense>` loading bailouts (`Technical Blog - Loading...` on `/blog` and empty DOM on `/devfolio`), **fixed on `fix/seo-canonical-wnc-20237597`**.
   - UX issue remains: technical posts and software case studies share visual templates almost identical to literary pages rather than giving code snippets, architecture diagrams, live demo/GitHub badges, and engineering metrics a dedicated crisp technical layout.
6. **Photography Storefront (`/photography`, `/photography/[slug]`, `/checkout/[orderId]`):**
   - Architectural outlier: Full Razorpay print shop embedded unlinked inside a writer/developer portfolio, skewing site-wide legal policies (`/privacy-policy`, `/terms-conditions`) and cluttering domain identity. Should either be spun out, archived cleanly, or repositioned transparently as a dedicated `"Prints"` showcase if active.

---

## E. Readability & Tamil Typography Audit

- **Declared vs. Loaded Fonts (`globals.css` vs. `layout.js`):** `globals.css` sets `body { font-family: 'Inter', -apple-system, ... }` and loads `Noto Sans Tamil` via raw `@font-face` pointing to `/fonts/NotoSansTamil-Regular.ttf` and `/fonts/Noto Sans Tamil Bold.ttf`. Neither `Inter` nor `Playfair Display` (referenced in `tailwind.config.js`) is imported via `next/font/google`, causing system font fallback and layout shift (`FOUT`).
- **Asset Format & Naming Overhead:** Uncompressed `.ttf` Tamil fonts with spaces in filenames (`/fonts/Noto Sans Tamil Bold.ttf`) hurt payload size and caching compared to `next/font/google` (`Noto_Sans_Tamil`, `Noto_Serif_Tamil`, `Plus_Jakarta_Sans` / `Inter`) WOFF2 subsets with `unicode-range` splitting.
- **Line Length, Line Height & Scannability:** Tamil Unicode glyphs have taller ascenders/descenders and vowel modifiers (`உ`, `ஊ`, `ி`, `ீ`, `ை`). Literary Tamil poetry and prose require generous line height (`1.85–2.0` for Tamil prose, stanza-preserving spacing for poetry) and constrained reading measure (`58–68ch`), whereas UI badges/buttons using `line-height: 1.2` or tight tracking clip Tamil diacritics cleanly.
- **Truncated Discovery:** Truncating `/quill` cards to 3 words prevents readers from distinguishing haiku/kavidhai (`கவிதை`), short stories (`சிறுகதை`), and essays (`கட்டுரை`) before opening the detail route.

---

## F. SEO, AEO, GEO & Entity Audit Summary

*(Full technical breakdown in [`CANONICALIZATION_AUDIT_WNC-20237597.md`](./CANONICALIZATION_AUDIT_WNC-20237597.md) and [`GOOGLE_SEARCH_CONSOLE_REMEDIATION.md`](./GOOGLE_SEARCH_CONSOLE_REMEDIATION.md).)*

- **Root Cause of `WNC-20237597`:** Confirmed live `?returnPage=N` pagination links on `/quill` (`3,778` items), `RootLayout` homepage canonical leaking onto `/privacy-policy`, `/terms-conditions`, `/photography`, `/offline`, `/subscription-verified`, `/unsubscribed`, `/cancellation-refund`, `/shipping-delivery`, broken `/blog/feed.xml` soft-404, and ObjectId self-canonical on `/spotlight/<objectId>`. **All fixed and test/build-verified on `fix/seo-canonical-wnc-20237597`.**
- **Sitemap Defects:** Confirmed live `11` `<image:loc>[object Object]</image:loc>` tags and unencoded `/spotlight/` Tamil URLs. **Fixed on branch.**
- **SSR & JSON-LD Defects:** Confirmed live `/blog` and `/devfolio` SSR bailouts, duplicate `Person` (3× on `/`) and `BlogPosting` (2× on blog posts) schemas, plus broken `SearchAction` (`/search?q=` → `404`), placeholder Yandex/FB verification tokens, and 404 asset links. **Fixed on branch.**
- **Pending Policy Decisions:** `public/robots.txt` contains invalid regex (`[0-9a-fA-F]`), stale GSC `Disallow` IDs blocking `410` confirmation, and blankets of `Allow: /` for training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`). Kept unmodified pending explicit owner sign-off.

---

## G. Performance, Rendering & Vercel Architecture Audit

- **Next.js `16.4.6` Hybrid Rendering Health:** `next build --webpack` cleanly builds `129` static paths (`98` prerendered `/quill/[quill_id]` routes capped cleanly to avoid `ENAMETOOLONG` on ultra-long Tamil slugs). However, `/quill`, `/blog`, and `/devfolio` should balance ISR (`revalidate = 300–3600`) vs. per-request `dynamic = 'force-dynamic'` (currently `/blog` and `/quill` run dynamically on every request).
- **Double-Fetch & Hydration Waste:** Previously, `/quill`, `/blog`, and `/devfolio` paired server DB queries with client Redux Toolkit Query (`src/services/api.js`) hooks that risked redundant client fetches after SSR (`QuillClientPage` `skip` condition fixed on branch).
- **Font & Image Asset Waste:** Loading raw `.ttf` Tamil fonts (`Noto Sans Tamil`) bypasses Google WOFF2 variable subsetting; unreferenced favicons/manifests (`safari-pinned-tab.svg`, `browserconfig.xml`, `favicon.svg`) triggered background `404` requests in browsers.
- **Custom Cache-Control Build Warning:** `next.config.mjs` explicitly overrides `/_next/static/:path*` `Cache-Control` (producing a Next.js build warning noting this can affect local dev caching behavior).

---

## H. Accessibility (WCAG 2.2 AA) Audit

| Area | Finding (Observed in Source) | Severity |
|---|---|---|
| **Global Color Override** | `globals.css` `* { color: var(--text-primary) !important; }` breaks semantic error/success/link states (form validation errors in `ContactForm`/`SubscriptionForm`, active links, disabled states) and overrides Tailwind utility contrast pairs. | **Critical** |
| **Keyboard Navigation & Focus Rings** | Modal dialogs (`SubscriptionModal.jsx`), custom dropdowns/filters, and reader drawers rely on custom markup that should be audited for focus-trap, `Escape` close, and visible `:focus-visible` outlines (risked by `*` CSS resets). | **High** |
| **Heading Hierarchy** | Live `/blog` emitted three competing `<h1>` tags (`Technical Blog - Loading...` twice + actual `<h1>`), and live `/devfolio` emitted **zero** `<h1>` tags in initial SSR HTML (fixed on branch). Static identity pages must enforce one semantic `<h1>` and sequential `<h2>` / `<h3>`. | **High** |
| **Image `alt` & Bilingual Semantics** | Good: Root `html` / `lang` tagging exists; `/quill/[slug]` sets `lang="ta"` on Tamil writings. Gap: Book covers, photography thumbnails, and fallback covers need consistently meaningful descriptive `alt` text without keyword stuffing. | **Medium** |
| **Motion Preferences** | Inline hero/card animations and scroll reveals should consistently respect `@media (prefers-reduced-motion: reduce)`. | **Medium** |

---

## I. Content, Copy & Identity Consistency Audit

1. **Outdated Portfolio Metrics (`"600+"` vs. `3,778`):** `HomeClient.jsx` and `writer/page.js` still state `"600+"` Tamil poems, stories & essays while production MongoDB has **`3,778` published writings** (`3,779` `/quill` sitemap entries). Update dynamically from DB / ISR counts or state a verified milestone.
2. **Author Naming Inconsistency:** Mixed usage of `"Ajithkumar R."`, `"Ajithkumar R"`, `"Ajith Kumar"`, and Tamil `"அஜித்குமார் இரா"`. Standardize on **`Ajithkumar R.`** as primary public byline with `Ajith Kumar` / `அஜித்குமார் இரா` in structured `alternateName`.
3. **Repetitive SEO Boilerplate Copy:** Multiple identity pages repeat near-identical biographical/FAQ paragraphs intended for disambiguation, creating fatigue for human visitors reading `/`, `/writer`, `/screenwriter`, `/filmmaker`, and `/about` sequentially.
4. **Duplicate Book Experience (`/books` vs. `/spotlight`):** `/books` renders hardcoded cards (`use client`/static JSX ignoring `dbBooks`) while `/spotlight` dynamically serves MongoDB `Book` records with detail pages at `/spotlight/[id]`.
5. **Legal Copy Mismatch:** `/privacy-policy` and `/terms-conditions` frame the entire domain around `"Photography Services"` and product shipping rather than literary publishing, newsletter subscriptions, comments, and Razorpay print purchases clearly separated.
6. **Dead Legacy Code:** `src/app/home/Hero.js` (contains outdated LinkedIn URL `ajithkumar-r-85b72016a`), `src/components/seo/PageSEO.jsx`, `TechnicalKeywords.jsx` (`next/head` no-ops in App Router), and unused schema components (`PersonSchema.jsx`, `DeveloperSchema.jsx`, `BlogSchema.jsx`, `BookSchema.jsx`) remain in the repo creating maintenance confusion.

---

## J. Consolidated Issue Register

| ID | Category | Issue Summary | Location | Severity | Status (`fix/seo-canonical-wnc-20237597`) |
|---|---|---|---|---|---|
| `AUD-01` | SEO / GSC `WNC-20237597` | `?returnPage=N` appended to `3,778` internal `/quill` card links | `src/app/quill/QuillClientPage.js` | Critical | **Fixed on branch** |
| `AUD-02` | SEO / Canonical | `RootLayout` leaked `canonical="https://www.ajithkumarr.com"` to child/legal/utility routes | `src/app/layout.js` + route files | Critical | **Fixed on branch** |
| `AUD-03` | SEO / Sitemap | `sitemap.xml` rendered `11` `<image:loc>[object Object]</image:loc>` tags & raw Tamil `/spotlight/` URLs | `src/app/sitemap.js`, `sitemap-entries.js` | Critical | **Fixed on branch** |
| `AUD-04` | SEO / SSR | `/blog` & `/devfolio` SSR rendered loading state / empty `<h1>` due to `useSearchParams()` in `<Suspense>` | `src/app/blog/page.js`, `devfolio/page.js` | Critical | **Fixed on branch** |
| `AUD-05` | SEO / Soft-404 | `/blog` advertised 404 URL `/blog/feed.xml` returning `200 OK` soft-404 | `src/app/blog/page.js`, `[blog_id]/page.js` | High | **Fixed on branch** |
| `AUD-06` | SEO / Redirect | `/spotlight/[id]`, `/blog/[blog_id]`, `/devfolio/[id]` served ObjectIds as `200` / self-canonical instead of `308` | `book-routing.js`, detail `page.js` | High | **Fixed on branch** |
| `AUD-07` | SEO / Security | `proxy.js` missed 25-char blocked GSC ID (`674617c4a56c8f57d03665fe6` → `404` instead of `410`) | `src/proxy.js` | Medium | **Fixed on branch** |
| `AUD-08` | SEO / Schema | Duplicate `Person` (3×), `BlogPosting` (2×), fake verification codes, 404 icon/search URLs | `layout.js`, `HomeClient.jsx`, detail pages | High | **Fixed on branch** |
| `AUD-09` | SEO / Robots | `public/robots.txt` has invalid regex `[0-9a-fA-F]`, stale GSC blocks, broad AI training `Allow` | `public/robots.txt` | High | **Open (Approval required)** |
| `AUD-10` | UI / CSS | `* { color: var(--text-primary) !important; }` overrides semantic error/muted/accent styles + conflicts with lavender bg | `src/app/globals.css`, `layout.js` | Critical | **Open (Redesign phase)** |
| `AUD-11` | Typography | Tamil `.ttf` fonts + filename whitespace + `Inter` declared without loading via `next/font` | `globals.css`, `layout.js`, `public/fonts/` | High | **Open (Redesign phase)** |
| `AUD-12` | UX / Content | `/quill` cards truncate Tamil text to **3 words** (`truncateBody(body, 3)`) | `src/app/quill/QuillClientPage.js` | High | **Open (Redesign phase)** |
| `AUD-13` | Content / Accuracy | Homepage & `/writer` claim `"600+"` writings vs. `3,778` live published works; `/books` ignores DB | `HomeClient.jsx`, `writer/page.js`, `books/page.js` | High | **Open (Redesign phase)** |
| `AUD-14` | IA / Navigation | `11`-link flat navbar; `/spotlight` & `/photography` missing from nav; `/photography` & legal copy mismatch | `Navbar.js`, `privacy-policy/page.js` | High | **Open (Redesign phase)** |
| `AUD-15` | DB / Production Ops | Pending MongoDB text-index recreation & Portfolio Admin slug-registry backfill | `docs/PRODUCTION_READINESS.md` | Medium | **Open (Ops approval)** |
| `AUD-16` | Audit Coverage | Live Chrome DevTools multi-viewport screenshots & authenticated GSC export blocked by missing `DevToolsActivePort` | External tool/session | Medium | **Open (Needs browser/GSC session)** |

---

## K. Recommended Future Experience & Design Direction

Do **not** chase dark-glass futuristic gimmicks. Ajithkumar R.'s strongest differentiator is the **rare synthesis of classical/contemporary Tamil literature with pragmatic full-stack engineering**:

1. **Editorial-Studio Design System:**
   - Warm archival paper light mode (`#FAF8F4` paper, `#181715` deep ink, `#5C5852` muted stone, refined terracotta or deep ink-indigo accent `1px` rules) paired with high-contrast low-glare obsidian dark mode (`#111214` / `#EAE6DF`) for late-night poetry reading.
   - Replace `!important` wildcard CSS overrides completely with semantic CSS custom properties (`--ink-primary`, `--ink-secondary`, `--ink-muted`, `--accent`, `--border-hairline`).
2. **Typography Pairings (Via `next/font/google`):**
   - **English Editorial Serif (Display / Literary Titles):** `Newsreader` or `Playfair Display` (matching existing Tailwind token intent).
   - **English UI & Engineering Sans / Mono:** `Inter` or `Plus Jakarta Sans` + `JetBrains Mono` / `Geist Mono` for DevFolio & Technical Blog code blocks.
   - **Tamil Reading Voice:** `Noto Serif Tamil` (literary poetry/books/headings) + `Noto Sans Tamil` (clean mobile scanning/UI cards), loaded via WOFF2 font subsetting with `line-height: 1.9` for Tamil body text.
3. **Coherent Information Architecture (5 Pillars + Utility):**
   - **Works (Literature):** Tamil Poetry & Archive (`/quill`), Published Books (unifying `/books` & `/spotlight`)
   - **Cinema:** Screenwriting (`/screenwriter`), Filmmaking (`/filmmaker`)
   - **Engineering:** Software Projects (`/devfolio`), Technical Blog (`/blog`)
   - **Profile:** Writer Overview (`/writer`), About (`/about`)
   - **Connect:** Contact & Subscribe drawer/page (plus transparent decision on archiving vs. isolating `/photography` prints).
4. **Card & Reader Polish:**
   - Expand `/quill` poem previews from 3 words to **3–4 meaningful stanzas / lines** (`whitespace-pre-line`) preserving poetic line breaks rather than flat word slicing!

---

## L. Phased 10-Stage Implementation Roadmap

1. **Phase 1 — Deploy SEO & Canonical Remediation (Ready Now):** Merge `fix/seo-canonical-wnc-20237597` to `main`, deploy to Vercel, validate live `sitemap.xml` / `/blog` / `/devfolio` / legal canonicals, and trigger GSC validation for `WNC-20237597`.
2. **Phase 2 — Browser Viewport & GSC Verification Pass:** Connect Chrome DevTools (`DevToolsActivePort`) + inspect live GSC `WNC-20237597` report, Core Web Vitals, and all 7 target viewports (`1920` down to `360px`).
3. **Phase 3 — `robots.txt` & Crawler Policy Finalization (Owner Approval):** Remove broken regex/legacy GSC blocks and explicitly ratify AI search (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`) vs. training (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) policies.
4. **Phase 4 — Design Token & Typography Reset:** Strip `* { color: ... !important }` from `globals.css`, remove `layout.js` gradient inline CSS, and migrate fonts cleanly to `next/font/google` (`Inter`, `Noto_Sans_Tamil`, `Noto_Serif_Tamil`, `Playfair_Display`, `JetBrains_Mono`).
5. **Phase 5 — Navigation & Identity Architecture:** Streamline the 11-item Navbar into grouped pillars, resolve `/books` vs. `/spotlight` duplication (sync `/books` directly with MongoDB `Book` model or redirect), and decide `/photography` storefront placement + clean legal copy.
6. **Phase 6 — Factual Copy & Identity Unification:** Replace stale `"600+"` counts with dynamic/accurate `3,778+` counts, standardize `"Ajithkumar R."` everywhere, remove redundant boilerplate FAQs, and add craft artifacts (loglines, stills, video embeds) to Screenwriter & Filmmaker.
7. **Phase 7 — Quill Literary Experience Upgrade:** Replace 3-word preview truncation with stanza-preserving Tamil poetry excerpts, polish `.reader` typography/themes, and prepare Poem Motion Studio video landing metadata.
8. **Phase 8 — DevFolio & Tech Blog Engineering Polish:** Add dedicated technical card badges, syntax-highlighted code blocks, architecture callouts, and interactive TOCs.
9. **Phase 9 — IndexNow & Automated Publish Pipeline:** Integrate safe, idempotent IndexNow pings on publish/unpublish events and run production Atlas text-index / Admin slug backfill (`docs/PRODUCTION_READINESS.md`).
10. **Phase 10 — Accessibility & Performance Sign-off:** WCAG 2.2 AA contrast/focus-trap/reduced-motion audit, Lighthouse & Core Web Vitals targets (`LCP < 2.5s`, `CLS < 0.05`, `INP < 200ms`), and cleanup of dead files (`Hero.js`, legacy `seo/*` no-ops).

---

## M. Release & Operational Considerations

- **Shared Contract Discipline:** Keep `src/lib/content-contract/*` byte-identical with `Portfolio Admin` (`CONTRACT.lock.json`) and coordinate any schema/slug migrations cleanly across both repos.
- **No Unapproved Production Mutations:** Maintain strict separation between code fixes (feature branches reviewed before `main` merge) and production MongoDB/Vercel environment changes.
- **Monitoring Cadence Post-Deploy:** Track GSC Index Coverage (`WNC-20237597` Validation status, Indexed count for legal/blog/devfolio/book pages, Image Indexing recovery after `<image:loc>` fix) weekly for 4 weeks following release.
