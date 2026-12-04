# Full-system audit: portfolio (public site) + portfolio_admin (CMS)

Date: 2026-12-04 · Branch: `main` in both repos · Account: ajith2401

This audit was done by reading the code and running the test suites. The public site was also checked in a browser against a local production build. That check used read-only requests against the real database; no content was created or changed. The admin UI was **not** exercised in a browser, so every admin finding comes from reading the code.

---

## A. Summary

|                            | Public site (`portfolio`)                | CMS (`portfolio_admin`)          |
| -------------------------- | ---------------------------------------- | -------------------------------- |
| Commits pushed             | `b8995f4`, `28f026d`                     | `7e16f6d`                        |
| Tests                      | `npm test` 212 pass / 0 fail             | `npm test` 713 pass / 0 fail     |
| Lint                       | 0 errors (existing warnings only)        | 0 errors (56 warnings, none new) |
| Build                      | `npm run build` passed (after `b8995f4`) | not run                          |
| Critical (P0) issues found | none                                     | none                             |

Both repos share an identical copy of the content contract (`src/lib/content-contract/`). `node scripts/contract-lock.mjs peer` confirms the two copies match.

## B. Model and enum compatibility

The Mongoose models for writings, tech blog, projects, books, comments and photography are byte-identical in the two repos. Every mismatch found therefore comes from **write paths** in the CMS or **read paths** on the public site, not from the models drifting apart.

| Area                                         | CMS writes                                            | Public reads                                                       | Status                                      |
| -------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------- |
| Status (writing / techblog / project / book) | draft / published / archived                          | `status: 'published'` everywhere                                   | ✅ matches                                  |
| Book status                                  | POST forces `draft`; the model default is `published` | contract `withBookVisibility`                                      | ✅ today; ⚠ latent (see F)                  |
| Writing category                             | lowercase enum values                                 | lowercase, with UI labels mapped (`src/lib/writing-categories.js`) | ✅ fixed in `b8995f4`                       |
| Tech-blog category                           | editor offers 6 of the 12 enum values                 | chips from `distinct` on published posts                           | ✅ compatible; ⚠ editor is missing 6 values |
| Project category                             | editor offers 6 of the 16 enum values                 | chips built from the first page of projects only                   | ⚠ P3                                        |
| `publishedAt` on edit-to-publish             | was never set (the hook is skipped)                   | lists sort by `publishedAt`                                        | ✅ fixed in `7e16f6d`                       |
| Project links                                | stored without validation                             | rendered as `href`                                                 | ✅ fixed on both sides                      |
| Comments                                     | no approve endpoint or UI                             | only `approved` comments are shown                                 | ⚠ open (see F)                              |

## C. Fixes made (verified)

### Public site

1. **Quill filters** (`b8995f4`): category values are normalised, sorting and date ranges work, and the list stays in sync with the URL. Checked in a browser: `?category=Poem` shows 949 poems and "Short Story" shows 941.
2. **List and search APIs** (`b8995f4`):
   - published content only;
   - page numbers and limits are clamped;
   - regex input is escaped;
   - `/api/search?q=a` returns 200 instead of 400.

   Verified with curl.

3. **Loading** (`b8995f4`):
   - removed an unused font, unused preconnects and two unused blog queries;
   - the contact form is lazy-loaded.

   No before/after timings were measured, so no speed-up figure is claimed.

4. **Related posts leaking drafts** (`28f026d`): `/api/tech-blog/[id]/related` returned drafts and archived posts when it was given the id of a draft. It now returns 404 unless the post is published, and it only ever lists published posts.
5. **Project links** (`28f026d`): links are rendered only when they are http(s) URLs (`src/lib/public/safe-href.js`).
6. **Sitemap** (`28f026d`):
   - writings marked noindex are excluded;
   - duplicate `$ne` keys that silently dropped the null check are fixed.

   Covered by a test.

7. **Shared contract `isSafeUrl`** (`28f026d` / `7e16f6d`): `/\evil.com` was accepted as a relative link, but browsers read it as `//evil.com`. Covered by a test.

### CMS

8. **Publish date on edit**: publishing an existing draft now sets `publishedAt`, and unknown status values return 400. Covered by a test.
9. **Mass assignment**: editor payloads can no longer set views, ratings, timestamps, `shortCode`, `slugHistory`, `readTime` or `wordCount`. Covered by a test.
10. **Project links validated**: a `javascript:` link now gets a 400 response. Covered by a test.
11. **401 responses** no longer echo the JWT library's error text.
12. **Login rate limit** keys on the IP the platform sets (`x-vercel-forwarded-for` / `x-real-ip`) before falling back to the client-controlled X-Forwarded-For. Covered by a test.
13. **Dashboard (Tech Blog and Projects)**:
    - a failed status change no longer reports success;
    - a double click on Save no longer creates a duplicate;
    - changing a filter resets to page 1.

    Verified by reading the code and running the unit suite only; not checked in a browser.

## D. Security (OWASP Top 10 2025 / API Top 10)

**Checked and OK in the CMS:**

- every mutating route requires authentication, with role checks;
- the JWT algorithm is pinned, tokens expire after 1 h and the secret fails closed;
- cookies are httpOnly, Secure and SameSite=Lax;
- origin checks on authenticated mutations;
- a CORS allowlist;
- no regex built from user input;
- image upload checks magic bytes and blocks SVG;
- security headers are set.

**Remaining:**

- **Medium:** the rate limiter is in-memory, so each serverless instance keeps its own count. There is no per-account lockout. Fix: a Mongo- or Redis-backed counter keyed by email.
- **Medium:** dependency advisories. GitHub reports 117 on the portfolio (4 critical) and 99 on the admin (2 critical), including `next`, `mongoose` and `dompurify`. The task forbids blind major upgrades, so these need a separate, tested upgrade pass. The exploitability of each advisory in this code has not been assessed.
- **Low:**
  - the project image upload in the CMS checks only the declared MIME type, not magic bytes;
  - login and logout skip the origin check;
  - the CSP allows `'unsafe-inline' 'unsafe-eval'`;
  - the sanitizer allows `id`/`class`;
  - JWTs cannot be revoked.
- **Low (public):** the tech-blog and project detail APIs return whole documents instead of a public DTO. Writings already use `toPublicWriting`.

## E. UI/UX (CMS, from the code)

The Writings studio and library are in good shape: autosave, version-conflict handling, an unload guard and a delete confirmation. The open items are in the shared Tech Blog / Project dashboard (`ContentSection.js`):

- **P1:** closing the editor (Esc, a backdrop click or Cancel) discards unsaved work with no prompt.
- **P2:**
  - search fires on every keystroke and uses Mongo `$text`, so partial words and Tamil substrings return nothing;
  - stale results show while a new query loads;
  - "Try again" reloads the whole page;
  - active filters are hidden when the panel is collapsed;
  - `archived` cannot be filtered or set from the UI;
  - server validation errors appear only as a 3-second toast.
- **P2 (Tamil text):** `rich-body.js` truncates the derived plain-text field by UTF-16 length and runs it through the sanitizer, so `a < b` style text is lost in the search and excerpt copy. The stored rich document is not altered.
- **P3:**
  - form labels are not linked to their inputs;
  - the dialog has no `role="dialog"` or focus trap;
  - icon buttons are labelled with `title` only;
  - library counts are stale after a delete.

## F. Open functional issues

| #   | Issue                                                                                                         | Severity    | Needs                                       |
| --- | ------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------- |
| 1   | Comments are stored as `pending`, but no CMS screen or endpoint approves them, so new comments never appear   | P2          | owner decision on moderation                |
| 2   | Public comment creation allows Writing/TechBlog only; the CMS has a Project comments route                    | P3          | decision                                    |
| 3   | Book model default `status: 'published'`: any future `Book.create` without a status would publish immediately | P2 (latent) | schema default change, needs owner approval |
| 4   | Search `totalResults` may count hidden records                                                                | P3          | code fix                                    |
| 5   | Legacy Markdown bodies: HTML-encoding issue                                                                   | P3          | code fix                                    |
| 6   | Legacy documents without `version` have no compare-and-set protection                                         | P3          | backfill (production DB)                    |
| 7   | Devfolio category chips come from page 1 only                                                                 | P3          | code fix (use `distinct`)                   |
| 8   | Revalidate URL uses the apex host (redirected); should be `www`                                               | P2          | env var change by owner                     |

## G. Performance and SEO

- Changes made: removed unused fonts, preconnects and queries; the contact form loads lazily; the sitemap respects noindex.
- Not measured: no Lighthouse or Web Vitals numbers were collected in this pass.
- Recommended, not done: a `{status, category, publishedAt}` index on writings. It needs an index build on the production database.

## H. Responsive layout and accessibility

- Done: the public list pages got labelled search inputs, `aria-pressed` on filter chips and a `role="status"` loader.
- **Not done in this pass:** the 320–1440 px browser sweep, the light/dark sweep (the site's own theme toggle) and the axe scan. These still need to be run. Nothing here was tested on a physical device.

## I. Items awaiting owner approval (production)

- Recreate the text index and backfill slugs and `version` (production DB writes).
- TTL index on `ratelimits`.
- Fix the revalidate URL env var (apex → www).
- Book model default status.
- Dependency upgrade pass (involves major versions).
- Unmerged branch `fix/seo-canonical-wnc-20237597` (`0b89e51`).

## J. How to re-verify

```sh
# portfolio
npm test && npm run lint && npm run build
# portfolio_admin
npm test && npm run lint
node scripts/contract-lock.mjs peer ../portfolio
```

Note: the admin `check-types` script (`tsc --noEmit`) does not type-check anything. The repo has no tsconfig, so tsc only prints its help text.
