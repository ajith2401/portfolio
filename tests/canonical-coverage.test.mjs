// The root layout sets `alternates.canonical` to the homepage, and Next.js metadata is inherited.
// Any route that does not set its own canonical (or opt out of indexing) therefore tells search
// engines "I am a duplicate of the homepage". This test walks every page route and requires that
// its own page/layout chain (excluding the root layout) sets `alternates`, uses a shared metadata
// helper that does, or marks the route noindex.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";

const APP = "src/app";
// Helpers that build `alternates.canonical` for a route (verified in their own tests).
const CANONICAL_HELPERS = [/buildWritingMetadata|writing-metadata/];
// The homepage itself legitimately uses the root layout's canonical.
const ROOT_PAGE = join(APP, "page.js");

function pages(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "api" || e.name.startsWith("_")) continue;
      out.push(...pages(p));
    } else if (/^page\.(js|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

function chainSource(page) {
  let src = readFileSync(page, "utf8");
  for (let d = dirname(page); d !== APP; d = dirname(d)) {
    const layout = join(d, "layout.js");
    if (existsSync(layout)) src += "\n" + readFileSync(layout, "utf8");
  }
  return src;
}

test("every public route sets its own canonical or is noindex", () => {
  const offenders = pages(APP)
    .filter((p) => p !== ROOT_PAGE)
    .filter((p) => {
      const src = chainSource(p);
      if (/alternates\s*:/.test(src)) return false;
      if (CANONICAL_HELPERS.some((re) => re.test(src))) return false;
      if (/index:\s*false/.test(src)) return false;
      if (/notFound\(\)|redirect\(/.test(src) && !/<[A-Za-z]/.test(src))
        return false; // pure redirect routes
      return true;
    });
  assert.deepEqual(
    offenders,
    [],
    `routes inheriting the homepage canonical:\n${offenders.join("\n")}`,
  );
});
