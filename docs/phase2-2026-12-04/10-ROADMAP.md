# Roadmap — P0 to P3 (2026-12-04)

Items marked ⏸ need your approval first (details in `09-PENDING_APPROVAL.md`).

## P0 — do first (correctness or security exposure)

1. Review and commit this phase's uncommitted work in both repos, then push both together so the CI drift check goes green ⏸.
2. Set `PORTFOLIO_REVALIDATE_URL` to the **www** host in the admin project ⏸. Without it, CMS edits to writings reach the site only when the cache expires.
3. Upgrade mongoose in both repos together (critical advisories), with the full test and e2e run ⏸.
4. Upgrade isomorphic-dompurify / dompurify in the admin (the sanitizer is on a reachable path) ⏸.

## P1 — next (data quality, SEO)

5. Run the read-only `report-content-slugs.mjs` against production, then repair missing or invalid slugs one ID at a time, with redirects ⏸.
6. Writings slug registry backfill (dry run, backup, then `--apply`) ⏸.
7. Port the SEO branch `fix/seo-canonical-wnc-20237597` by hand, item by item ⏸.
8. Revalidate the public site on Tech Blog and Project writes (CMS idea #1). Small; removes the 1-hour delay on `/devfolio`.
9. Books model default → `draft` ⏸.

## P2 — quality

10. Remove unused `jsonwebtoken`; cloudinary ≥ 2.7; bcrypt 6; nodemailer and sharp majors (one at a time) ⏸.
11. Widen `tsconfig.check.json` to more admin files; never exclude a failing file.
12. Investigate the Poem Studio e2e specs (18–25): see `08-TESTING_REPORT.md`.
13. Clean up orphaned Cloudinary uploads when a Project write fails.
14. Real-device / WebKit check of Tamil rendering (iOS Safari) ⏸.
15. Field performance: read Vercel Speed Insights / CrUX for real users before tuning further. The lab numbers in `06` are not field data.

## P3 — nice to have

16. Draft preview link, scheduled publish (needs a scheduled job ⏸), local autosave, status audit log.
17. Larger tap targets for the small homepage text links ("View Details", "Amazon").
18. `engines` field and `browserslist` in both repos ⏸.
19. Text index for admin search once collections are large ⏸.
