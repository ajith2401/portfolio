# Performance — 2026-12-04 (lab only)

**These are lab numbers from one laptop. They are not field data and say nothing about what real visitors experience.** For field data, use Vercel Speed Insights or Chrome UX Report (CrUX) for `www.ajithkumarr.com`; neither was read in this phase.

## Setup

- Local production build, local test database, synthetic content.
- Chromium, 390×844, **4× CPU slowdown**, network throttled to ~1.6 Mbps down / 150 ms RTT.
- Cold load (new context), **median of 3** per page.
- TTFB is near zero because server and browser are on the same machine. It is meaningless here.

## Results (after this phase's changes)

| Page                   | FCP (ms) | LCP (ms) | CLS   | Load (ms) | Transfer (KB) |
| ---------------------- | -------- | -------- | ----- | --------- | ------------- |
| `/`                    | 1460     | 3112     | 0.031 | 2961      | 560           |
| `/quill`               | 1008     | 1008     | 0     | 3029      | 727           |
| `/quill/qa-writing-2`  | 1668     | 3916     | 0.040 | 3776      | 716           |
| `/blog`                | 1264     | 1344     | 0     | 2870      | 531           |
| `/blog/qa-tech-post-1` | 1264     | 1264     | 0.001 | 3161      | 555           |
| `/devfolio`            | 1232     | 1320     | 0     | 2858      | 526           |
| `/about`               | 952      | 952      | 0     | 2778      | 526           |

The script also logged a per-page JavaScript size, but it read 1 KB for every page. That is a bug in my measurement (it reads `transferSize`, which can be 0), so it is not reported.

## Reading the numbers

- Every page stays under ~0.04 CLS in this setup.
- The two slowest LCPs are the homepage (3.1 s) and a writing page (3.9 s) under heavy throttling. Next step: identify the LCP element on each (likely a hero image or a web font for Tamil text) before changing anything.
- `/devfolio` now paints real content from the server HTML instead of a skeleton. No before/after number was taken for it under identical conditions, so no speed-up figure is claimed.
- ~530–730 KB per page on a cold load. A bundle analysis (`next-bundle-optimizer` / `@next/bundle-analyzer`) is the next step if field data shows a problem.

## Recommended next steps

1. Read field data (Speed Insights / CrUX) first. Tune only what real users see as slow.
2. Find the LCP elements on `/` and writing pages; check `priority` on hero images and the Tamil font loading strategy (`font-display`, subsetting).
3. Bundle analysis on the largest routes (`/quill`).
