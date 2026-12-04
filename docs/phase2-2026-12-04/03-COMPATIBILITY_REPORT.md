# Compatibility — 2026-12-04

## Runtime and framework

|                                 | portfolio       | portfolio_admin                                                                        |
| ------------------------------- | --------------- | -------------------------------------------------------------------------------------- |
| Next.js                         | ^16.4.6         | ^16.4.6                                                                                |
| React                           | ^19.3.1         | ^19.3.1                                                                                |
| mongoose (range / installed)    | ^8.8.3 / 8.15.2 | ^8.8.3 / 8.10.1                                                                        |
| Tailwind                        | ^3.3.3          | ^3.4.1                                                                                 |
| ESLint                          | ^9.39.5         | ^9                                                                                     |
| TypeScript                      | — (JS only)     | 5.7.3, now an explicit devDependency (it was only a hoisted peer of typescript-eslint) |
| `engines`                       | not set         | not set                                                                                |
| Local Node used for every check | 22.23.2         | 22.23.2                                                                                |

- **Node:** CI is pinned to Node 22. Vercel defaults new projects to Node 26 and has deprecated Node 20. The project's Node setting was not changed, because that is hosting configuration. Recommendation: set `"engines": { "node": ">=22 <27" }` in both repos and keep the Vercel project on 22.x or 24.x until a build has been verified on that version. _Owner approval needed._
- **mongoose skew:** the two repos share the model files byte-for-byte but run different mongoose versions (8.15.2 and 8.10.1). Upgrade both together within 8.x (≥ 8.25; see the security report).
- **Shared code parity:** at this phase's end, `cmp` of the models and `slugGenerator.js` across repos, and `contract-lock peer`, are reported in `08-TESTING_REPORT.md`.

## Browsers

- No `browserslist` is set, so Next.js defaults apply (Chrome 111+, Edge 111+, Firefox 111+, Safari 16.4+).
- The browser sweep (`05-BROWSER_REPORT.md`) used **Chromium only**, through Playwright **viewport emulation**. It is **not physical-device testing** and does not cover WebKit, Safari or Firefox. Before claiming iOS Safari support, run the same sweep on a real iPhone or BrowserStack, with special attention to Tamil shaping. Tamil rendering depends on the platform's fonts and shaper.

## Tamil text

- The pages declare `lang` (checked per page in the sweep). Tamil content is rendered unchanged. No Tamil text was edited in this phase.
- Slugs:
  - Writings keep Tamil slugs (percent-encoded in URLs).
  - Tech Blog and Project slugs are ASCII-only by schema. Tamil titles now get a generated ASCII slug instead of a 400 error.
