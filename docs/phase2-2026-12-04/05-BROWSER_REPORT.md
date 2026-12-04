# Browser audit — 2026-12-04

## Method (and its limits)

- **Chromium only, Playwright viewport emulation.** This is **not physical-device testing**, and it does not cover WebKit (Safari) or Firefox.
- Local production build (`next build` + `next start`) against a **local test database** (`portfolio_e2e` on 127.0.0.1:27118) with synthetic QA content. No production data.
- Viewports: 320×740, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900.
- Pages: `/`, `/quill`, `/quill/qa-writing-1`, `/quill/qa-writing-2`, `/blog`, `/blog/qa-tech-post-1`, `/devfolio`, `/about`. That is 8 × 8 = 64 runs, each in light and dark.
- **Dark mode was tested with the site's own theme toggle** (clicked in the header), then reloaded to check it stays on. It was not forced through `prefers-color-scheme`.
- Per run: HTTP status, horizontal overflow (and the element causing it), the number of `h1` elements, images without `alt`, `lang`, small tap targets, console errors. Full-page screenshots in `.playwright-cli/sweep-2026-12-04/` (before) and `.playwright-cli/sweep-2026-12-04-after/` (after; git-ignored).
- axe-core (WCAG 2.2 AA rules) on `/about` (light and dark), `/devfolio`, and the blog post (dark).

## Findings and status

| #   | Finding                                                                                                                                                                                                                                    | Severity                                              | Status                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Blog post code block widened the page: 708 px overflow at 320 px, still 28 px at 1024                                                                                                                                                      | High                                                  | **Fixed, verified:** 0 overflow in all 64 runs; the block scrolls inside itself            |
| 2   | Dark theme applied only after hydration, so a reload flashed light first                                                                                                                                                                   | Medium                                                | **Fixed, verified:** `data-theme="dark"` already set at DOMContentLoaded (4/4 checks)      |
| 3   | `/about` "Contact Me": text 1.72:1 (light) and 1.42:1 (dark); on hover the text took the background colour and vanished. Cause: global `button { color: inherit !important }` / `button:hover { color: var(--accent-primary) !important }` | High (WCAG 1.4.3)                                     | **Fixed, verified:** white on #404040 and #171717 on #d4d4d4, the same on hover; axe clean |
| 4   | Dark code block: #fafafa text on a white block (1.04:1)                                                                                                                                                                                    | High (WCAG 1.4.3)                                     | **Fixed, verified:** #fafafa on #262626; axe clean                                         |
| 5   | `/devfolio` category select had no accessible name (axe critical)                                                                                                                                                                          | High (WCAG 4.1.2)                                     | **Fixed, verified:** `aria-label`; the search input is labelled too                        |
| 6   | `/devfolio` server HTML contained only a loading skeleton                                                                                                                                                                                  | High (SEO, first paint)                               | **Fixed, verified:** 5/5 test projects in the HTML                                         |
| 7   | Admin editor modal (`src/components/ui/dialog.jsx`) had no `role="dialog"` / `aria-modal`                                                                                                                                                  | Medium (WCAG 4.1.2)                                   | **Fixed, verified** by e2e spec 27                                                         |
| 8   | Small text links on the homepage: "View Details" 91×16, "Amazon" 62×16                                                                                                                                                                     | Low (WCAG 2.5.8 may pass under the spacing exception) | Open (P3)                                                                                  |
| 9   | The skip link reports 1×1                                                                                                                                                                                                                  | —                                                     | Not a defect (hidden until focused)                                                        |
| 10  | Console: `/_vercel/insights` and `/_vercel/speed-insights` 404 / MIME errors                                                                                                                                                               | —                                                     | Local-only: those scripts exist only on Vercel                                             |

After the fixes: 64/64 runs returned 200, with 0 overflow, the toggle found and working, dark kept after reload, and one `h1` and no missing `alt` on every page.

## Not covered

- Real iPhone / Android devices, Safari and Firefox. Tamil shaping depends on the platform's fonts and should be checked on a real iOS device ⏸.
- Pages behind login or payment (checkout) were not exercised.
- Screen-reader walkthroughs (VoiceOver, TalkBack) were not done. axe catches only part of WCAG.
