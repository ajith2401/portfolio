# CMS (portfolio_admin) — 2026-12-04 (Phase 1, Phase 4)

All changes are **uncommitted** in `/Users/ajithkumarr/Desktop/portfolio_admin`. Whether they are verified is stated per item. Being "in the source" is not the same as "verified in a browser". The e2e results are in `08-TESTING_REPORT.md`.

## 1. Open issues closed (Phase 1)

### 1.1 Unsaved-changes guard

- `editors/useDirtyTracking.js` (new) marks the editor dirty when:
  - form fields differ from what was loaded, or
  - the user typed anywhere, including the rich editor. The rich document is _not_ compared, because the editor normalises it on mount and that would give false positives.
- `TechBlogEditor` and `ProjectEditor` report dirty state to `ContentSection`. Closing the dialog (Esc, backdrop or Cancel) asks for confirmation when there are unsaved changes, and so does `beforeunload`.

### 1.2 Admin search

- `src/lib/admin-search.js` (new):
  - fixed fields per content type;
  - the term is regex-escaped and capped at `MAX_QUERY_CHARS = 100`;
  - the query runs with `maxTimeMS: 3000`, and a timeout returns **503** instead of hanging.
- Wired into the Tech Blog, Project, Writings and Comments list APIs and the dashboard search box. **No unbounded regex** reaches MongoDB.
- Large collections will still scan. If the counts grow, the follow-up is a text index (an index creation in production needs approval).

### 1.3 Archive and restore

- New `archived` status in `StatusSelect` and the dashboard filter. Archiving asks for confirmation; restoring brings the item back as a **draft**, not straight to published.
- The public site treats only `published` as visible, so archived items are hidden without being deleted.

### 1.4 Comment moderation

- `/admin/comments` page and `CommentModeration.jsx` (new), plus a nav item in `AdminShell`.
- `/api/comments` (new): admin-only list and bulk status change.
- Status ∈ {pending, approved, rejected}. IDs are validated as ObjectIds and de-duplicated. Anything else gets a 400.

## 2. Contract and lifecycle (Phase 2)

- **Contract lock:** the shared content contract (`src/lib/content-contract/`) is byte-identical in both repos. `node scripts/contract-lock.mjs check` passes in both, and `peer` passes in both directions.
- **CI drift check:** new `.github/workflows/ci.yml` in both repos. It runs tests, lint, type-check (admin), the contract-lock check, and a peer job that checks out the other public repo and runs `contract-lock peer`. Not pushed. The drift job will be red until both repos are pushed with the matching contract.
- **Books status:** the API forces `status: 'draft'` on create (guard test). The model default stays `published`. Changing the model default would also affect existing scripts and imports, so it is left for your approval (see the pending list). The migration note is in `09-PENDING_APPROVAL.md`.
- **Slugs:**
  - Tamil titles used to make Tech Blog and Project creates fail. Their schema validator is ASCII-only, while the shared generator keeps Tamil letters. The new `generateAsciiSlug` falls back to a generated slug and never changes the title.
  - The read-only `scripts/report-content-slugs.mjs` finds legacy problems (see the SEO report).

## 3. Type checking (Phase 9)

- `npm run check-types` used to be `tsc --noEmit` with no tsconfig, so it printed help text and checked nothing.
- It is now `tsc -p tsconfig.check.json`: `allowJs` + `checkJs` over the security-critical libraries (content-update, admin-search, comment-moderation, image-validation, auth, book-service, rich-body, sanitize), the content contract and the slug generator.
- **Proven to catch errors:** planted errors produced TS2305, TS2551 and TS2339, exit 2. Clean, it exits 0.
- It found 2 real type errors in the shared `structured-data.js`, fixed with JSDoc only (no runtime change).
- Widen the include list over time and never exclude a failing file.

## 4. CMS improvements — recommendations (Phase 4; not built)

Recommended before building, in order of value:

| #   | Improvement                                                                               | Why                                                                                               | Size |
| --- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| 1   | Revalidate the public site on Tech Blog and Project writes (the same helper writings use) | Projects now refresh within ≤ 1 h; this would make it immediate                                   | S    |
| 2   | Clean up the uploaded image when the DB write fails (Project PUT)                         | Stops orphaned Cloudinary assets                                                                  | S    |
| 3   | "Preview on site" link for drafts (signed, short-lived)                                   | Lets you check Tamil typography before publishing                                                 | M    |
| 4   | Scheduled publish (`publishAt`)                                                           | Common editorial need. Needs a schedule or cron, which is a hosting change, so approval is needed | M    |
| 5   | Autosave a local draft (localStorage) in addition to the unsaved guard                    | Protects long Tamil pieces from browser crashes                                                   | S    |
| 6   | Text index for admin search                                                               | Only when collections are large. Production index, so approval is needed                          | S    |
| 7   | Audit log of status changes (who and when)                                                | Accountability on publish, archive and moderation                                                 | M    |
