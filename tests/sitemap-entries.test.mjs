import test from 'node:test';
import assert from 'node:assert/strict';
import {
  writingSitemapEntry,
  bookSitemapEntry,
  blogSitemapEntry,
  projectSitemapEntry,
  buildSitemapEntries,
} from '../src/lib/public/sitemap-entries.js';

const base = {
  title: 'நிலா',
  slug: 'நிலா-ஒளி',
  status: 'published',
  updatedAt: '2025-03-04T00:00:00Z',
  publishedAt: '2025-01-01T00:00:00Z',
};

test('Tamil slug is percent-encoded and lastmod uses updatedAt', () => {
  const e = writingSitemapEntry(base);
  assert.equal(e.url, 'https://www.ajithkumarr.com/quill/' + encodeURIComponent('நிலா-ஒளி'));
  assert.ok(/^https:\/\/www\.ajithkumarr\.com\/quill\/[A-Za-z0-9%\-_.~]+$/.test(e.url));
  assert.equal(e.lastModified.toISOString(), '2025-03-04T00:00:00.000Z');
});

test('drafts, archived, noindex, missing slugs and ObjectId slugs are excluded', () => {
  assert.equal(writingSitemapEntry({ ...base, status: 'draft' }), null);
  assert.equal(writingSitemapEntry({ ...base, status: 'archived' }), null);
  assert.equal(writingSitemapEntry({ ...base, seo: { robots: { index: false } } }), null);
  assert.equal(writingSitemapEntry({ ...base, slug: '' }), null);
  assert.equal(writingSitemapEntry({ ...base, slug: '507f1f77bcf86cd799439011' }), null);
  assert.equal(writingSitemapEntry({ ...base, title: '  ' }), null);
});

test('short works are included (no word-count rule)', () => {
  assert.ok(writingSitemapEntry({ ...base, wordCount: 6 }));
});

test('lastmod falls back to publishedAt, then undefined', () => {
  assert.equal(writingSitemapEntry({ ...base, updatedAt: null }).lastModified.toISOString(), '2025-01-01T00:00:00.000Z');
  assert.equal(writingSitemapEntry({ ...base, updatedAt: null, publishedAt: null }).lastModified, undefined);
});

test('bookSitemapEntry percent-encodes Tamil slugs, emits string[] images, and respects book visibility', () => {
  const pubBook = bookSitemapEntry({
    title: 'ஆண்டெனா மீதமர்ந்த காக்கை',
    slug: 'ஆண்டெனா-மீதமர்ந்த-காக்கை',
    status: 'published',
    updatedAt: '2025-06-13T18:07:32.715Z',
    coverImage: 'https://res.cloudinary.com/dk5p5vrwa/image/upload/v1/cover.jpg',
  });
  assert.equal(
    pubBook.url,
    'https://www.ajithkumarr.com/spotlight/' + encodeURIComponent('ஆண்டெனா-மீதமர்ந்த-காக்கை')
  );
  assert.deepEqual(pubBook.images, ['https://res.cloudinary.com/dk5p5vrwa/image/upload/v1/cover.jpg']);
  assert.ok(bookSitemapEntry({ title: 'Legacy', slug: 'legacy-book' })); // legacy absent status is public
  assert.equal(bookSitemapEntry({ title: 'Draft', slug: 'draft-book', status: 'draft' }), null);
  assert.equal(bookSitemapEntry({ title: 'Null', slug: 'null-book', status: null }), null);
  assert.equal(bookSitemapEntry({ title: 'Hidden', slug: 'hidden-book', status: 'published', seo: { robots: { index: false } } }), null);
});

test('blogSitemapEntry and projectSitemapEntry filter non-published/noindex and emit string[] images', () => {
  const blog = blogSitemapEntry({
    title: 'Next.js Guide',
    slug: 'nextjs-guide',
    status: 'published',
    updatedAt: '2025-07-09T09:23:35.788Z',
    images: { large: 'https://example.com/a.jpg' },
  });
  assert.equal(blog.url, 'https://www.ajithkumarr.com/blog/nextjs-guide');
  assert.deepEqual(blog.images, ['https://example.com/a.jpg']);
  assert.equal(blogSitemapEntry({ title: 'Draft', slug: 'draft', status: 'draft' }), null);

  const proj = projectSitemapEntry({
    title: 'Claude Cert Prep',
    slug: 'claude-cert-prep',
    status: 'published',
    images: { featured: 'https://example.com/p.jpg' },
  });
  assert.equal(proj.url, 'https://www.ajithkumarr.com/devfolio/claude-cert-prep');
  assert.deepEqual(proj.images, ['https://example.com/p.jpg']);
  assert.equal(projectSitemapEntry({ title: 'Archived', slug: 'arch', status: 'archived' }), null);
});

test('buildSitemapEntries keeps deterministic lastmod, canonical host, and deduplicates invalid/duplicate entries', () => {
  const entries = buildSitemapEntries({
    writings: [base, { ...base, slug: 'bad', title: '' }],
    books: [{ title: 'Book', slug: 'ஆண்டெனா', status: 'published', updatedAt: '2025-06-13T18:07:32.715Z' }],
    techBlogs: [{ title: 'Post', slug: 'post-1', status: 'published', updatedAt: '2025-07-09T09:23:35.788Z' }],
    projects: [{ title: 'Proj', slug: 'proj-1', status: 'published', updatedAt: '2026-10-29T16:27:17.588Z' }],
  });
  const urls = entries.map((e) => e.url);
  assert.equal(new Set(urls).size, urls.length);
  for (const u of urls) assert.ok(u.startsWith('https://www.ajithkumarr.com'));
  const writerEntry = entries.find((e) => e.url === 'https://www.ajithkumarr.com/writer');
  assert.equal(writerEntry.lastModified.toISOString(), '2025-03-04T00:00:00.000Z');
  const aboutEntry = entries.find((e) => e.url === 'https://www.ajithkumarr.com/about');
  assert.equal(aboutEntry.lastModified, undefined);
});
