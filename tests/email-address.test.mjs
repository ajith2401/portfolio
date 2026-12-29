import test from "node:test";
import assert from "node:assert/strict";
import { parseSingleEmail } from "../src/lib/email-address.js";

test("accepts one ordinary address", () => {
  for (const ok of [
    "a@example.com",
    "first.last+tag@sub.example.co.in",
    "o'neil@example.org",
    "பயனர்@example.com",
  ]) {
    assert.equal(parseSingleEmail(ok), ok);
  }
  assert.equal(parseSingleEmail("  a@example.com \n"), "a@example.com");
});

test("rejects lists, display names, non-strings and oversized input", () => {
  for (const bad of [
    "a@example.com,b@example.com",
    "a@example.com; b@example.com",
    "a@example.com b@example.com",
    "Name <a@example.com>",
    "group: a@example.com;",
    '"a"@example.com',
    "a@example.com (note)",
    "a@b",
    "a@@example.com",
    "a@example..com",
    "",
    `${"a".repeat(260)}@example.com`,
    ",".repeat(100000),
    undefined,
    null,
    42,
    ["a@example.com"],
    { address: "a@example.com" },
  ]) {
    assert.equal(parseSingleEmail(bad), null, String(bad).slice(0, 40));
  }
});
