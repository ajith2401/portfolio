// /devfolio is statically prerendered. A useSearchParams() call in its client component makes
// Next.js render only the Suspense fallback into the static HTML, so crawlers saw no projects.
// The project list must also refresh without a deploy (admin project writes don't revalidate it).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const client = readFileSync("src/app/devfolio/DevfolioClient.js", "utf8");
const page = readFileSync("src/app/devfolio/page.js", "utf8");

test("DevfolioClient does not call useSearchParams (keeps the project list in the static HTML)", () => {
  assert.doesNotMatch(client, /useSearchParams\s*\(/);
  assert.doesNotMatch(client, /import[^;]*useSearchParams[^;]*from/);
});

test("DevfolioClient still applies ?page/?category/?search after mount", () => {
  assert.match(client, /new URLSearchParams\(window\.location\.search\)/);
  for (const k of ["page", "category", "search"]) assert.match(client, new RegExp(`params\\.get\\('${k}'\\)`));
});

test("/devfolio revalidates on a timer", () => {
  const m = page.match(/export const revalidate\s*=\s*(\d+)/);
  assert.ok(m, "devfolio/page.js must export a numeric revalidate");
  assert.ok(Number(m[1]) > 0 && Number(m[1]) <= 86400);
});
