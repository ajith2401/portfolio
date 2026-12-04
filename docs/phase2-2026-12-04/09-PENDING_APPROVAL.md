# Waiting for owner approval — 2026-12-04

Nothing below has been done. Each item touches production, hosting, the public Git history, or a dependency upgrade, and needs your explicit go-ahead.

## A. Git (both repos)

1. **Review and commit the uncommitted work.** Nothing from this phase is committed. The file lists are in `01-AUDIT_REPORT.md` §3.
   - Your own pre-existing changes are mixed into some of the same files:
     - admin `package.json`: your `db:collections` script line sits next to my `check-types`, `@types/node` and `typescript` changes;
     - portfolio models, `slugGenerator.js`, the contract lock and `structured-data.js`.
   - Use `git add -p` to separate them if you want separate commits.
2. **Push** both repos (this enables the new CI workflows). Push both together: the contract-drift job checks the other repo's `main`, so it is red until both carry the same contract.
3. **SEO branch** `fix/seo-canonical-wnc-20237597`: decide whether to port it by hand (recommended, item by item; see `07-SEO_LIFECYCLE_REPORT.md` §3). It must not be merged as-is: it conflicts in 9 files.

## B. Hosting and environment (Vercel)

4. Admin project: `PORTFOLIO_REVALIDATE_URL=https://www.ajithkumarr.com/api/revalidate` (www host), with `REVALIDATE_SECRET` equal in both projects. Redeploy the admin, then test by editing a writing.
5. Node version: keep both projects on 22.x or 24.x. Optionally add `engines` in `package.json` (a code change, but it affects builds).

## C. Production database (read-only first, then writes)

6. Run `scripts/report-content-slugs.mjs` (admin, **read-only**) against production and review the proposals.
7. Writings slug registry: `scripts/backfill-slug-registry.mjs --apply` off-hours, **after** a dry run and a backup.
8. Tech Blog and Project slug repairs from item 6: per-ID updates, only for missing or invalid slugs. These models have no slug history, so add redirects for any published URL that changes.
9. Indexes: none created. A unique `slug` index build fails if duplicates exist, so do item 6 first. Add a text index for admin search only if collections grow large.

## D. Dependency upgrades (each one separately, with the full test and e2e run)

| #   | Upgrade                                     | Repo               | Why                                | Risk                               |
| --- | ------------------------------------------- | ------------------ | ---------------------------------- | ---------------------------------- |
| 10  | mongoose → latest 8.x (≥ 8.25)              | **both, together** | critical advisories; shared models | Low–medium                         |
| 11  | isomorphic-dompurify / dompurify (≥ 3.4.18) | admin              | sanitizer is reachable             | Low; re-run the sanitizer tests    |
| 12  | cloudinary ≥ 2.7.0                          | both               | advisory (not reachable today)     | Low                                |
| 13  | remove unused `jsonwebtoken`                | admin              | pulls in vulnerable `jws`; unused  | Low                                |
| 14  | bcrypt 6                                    | admin              | transitive tar and node-pre-gyp    | Medium (native module; test login) |
| 15  | nodemailer 10, sharp 0.35                   | portfolio          | advisories                         | Medium (major versions)            |

## E. Product decisions

16. **Books model default status.** Today the model default is `published`; the API forces `draft` on create.
    - Option 1 (recommended): change the model default to `draft`. Existing books are unaffected, because defaults apply only to new documents. Scripts or imports that relied on the default would then create drafts.
    - Option 2: keep it as is (the API guard covers the admin UI).

    Migration note: no data migration is needed for either option. If you choose Option 1, grep `scripts/` for `Book.create` and `new Book(` and set `status` explicitly where publishing is intended.

17. CMS improvements in `02-CMS_REPORT.md` §4. Scheduled publish needs a scheduled job (a hosting change).
18. Physical-device or BrowserStack check of Tamil rendering on iOS Safari (not done; emulation only).
