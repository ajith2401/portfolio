// Production leak (2026-12-05): /api/tech-blog and the /blog/<slug> HTML exposed author.email and
// every reader's email from ratings[]. The author is an embedded { name, email } object, so a
// `.select('… author')` or `.populate('author', 'name')` still returned the email.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { toPublicTechBlog } from "../src/lib/public/tech-blog.js";

const doc = {
  _id: { toString: () => "64b000000000000000000001" },
  __v: 3,
  title: "Post",
  slug: "post",
  status: "published",
  author: { name: "Ajithkumar", email: "author@example.test" },
  ratings: [
    {
      name: "Reader",
      email: "reader@example.test",
      rating: 5,
      comment: "Nice",
      createdAt: new Date("2026-01-02T00:00:00Z"),
    },
  ],
  averageRating: 5,
  publishedAt: new Date("2026-01-01T00:00:00Z"),
};

test("toPublicTechBlog drops every email address and __v", () => {
  const out = toPublicTechBlog(doc);
  assert.doesNotMatch(JSON.stringify(out), /@example\.test/);
  assert.equal(out.__v, undefined);
  assert.deepEqual(out.author, { name: "Ajithkumar" });
  assert.deepEqual(out.ratings, [
    {
      name: "Reader",
      rating: 5,
      comment: "Nice",
      createdAt: "2026-01-02T00:00:00.000Z",
    },
  ]);
  assert.equal(out._id, "64b000000000000000000001");
  assert.equal(out.publishedAt, "2026-01-01T00:00:00.000Z");
  assert.equal(out.averageRating, 5);
});

test("toPublicTechBlog accepts hydrated documents and null", () => {
  assert.equal(toPublicTechBlog(null), null);
  const out = toPublicTechBlog({ toObject: () => doc });
  assert.doesNotMatch(JSON.stringify(out), /@example\.test/);
});

const read = (p) => readFileSync(p, "utf8");

test("public tech-blog queries never select the whole author object", () => {
  for (const p of [
    "src/app/blog/page.js",
    "src/app/api/search/route.js",
    "src/app/api/category/[slug]/route.js",
    "src/app/api/tech-blog/category/[category]/route.js",
  ]) {
    const selects = read(p).match(/\.select\('[^']*'\)/g) || [];
    for (const s of selects)
      assert.doesNotMatch(s, /\bauthor\b(?!\.name)/, `${p}: ${s}`);
  }
});

test("/api/tech-blog list excludes ratings and the author's email", () => {
  const src = read("src/app/api/tech-blog/route.js");
  assert.match(src, /ratings:\s*0/);
  assert.match(src, /'author\.email':\s*0/);
});

test("/api/tech-blog/[id] GET and /blog/[blog_id] serialise through toPublicTechBlog", () => {
  const api = read("src/app/api/tech-blog/[id]/route.js");
  const get = api.slice(
    api.indexOf("export async function GET"),
    api.indexOf("export async function PUT"),
  );
  assert.doesNotMatch(get, /data:\s*\{\s*techBlog\s*\}/);
  assert.match(get, /toPublicTechBlog\(techBlog\)/);

  const page = read("src/app/blog/[blog_id]/page.js");
  const body = page.slice(
    page.indexOf("export default async function BlogDetailPage"),
  );
  assert.match(body, /<BlogDetailClient blog=\{techBlogData\}/);
  assert.match(body, /toPublicTechBlog\(techBlog\)/);
  // Drafts must never render on the public page.
  for (const q of body.match(/TechBlog\.find\w*\([^)]*\)/g) || []) {
    assert.match(q, /status:\s*'published'/, q);
  }
});
