import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveBookRoute } from '../src/lib/public/book-routing.js';
import { buildWritingMetadata } from '../src/lib/public/writing-metadata.js';

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

test('RootLayout does not leak homepage canonical to child routes, and Home page declares its own canonical', () => {
  const layoutSrc = read('src/app/layout.js');
  assert.equal(/alternates\s*:\s*\{[^}]*canonical/.test(layoutSrc), false, 'layout.js must not set global alternates.canonical');
  assert.equal(layoutSrc.includes('your-yandex-verification-code'), false);
  assert.equal(layoutSrc.includes('1234567890ABCDEF'), false);
  assert.equal(layoutSrc.includes('app_store_id'), false);
  assert.equal(layoutSrc.includes('/search?q='), false);

  const homeSrc = read('src/app/page.js');
  assert.ok(/canonical:\s*['"]https:\/\/www\.ajithkumarr\.com['"]/.test(homeSrc));
});

test('Legal and utility routes declare self-canonical or noindex appropriately', () => {
  for (const [file, route] of [
    ['src/app/privacy-policy/page.js', '/privacy-policy'],
    ['src/app/terms-conditions/page.js', '/terms-conditions'],
    ['src/app/cancellation-refund/page.js', '/cancellation-refund'],
    ['src/app/shipping-delivery/page.js', '/shipping-delivery'],
    ['src/app/photography/layout.js', '/photography'],
  ]) {
    const src = read(file);
    assert.ok(src.includes(`https://www.ajithkumarr.com${route}`), `${file} missing self-canonical`);
  }

  for (const file of [
    'src/app/offline/page.js',
    'src/app/subscription-verified/page.js',
    'src/app/unsubscribed/page.js',
    'src/app/not-found.jsx',
    'src/app/checkout/[orderId]/layout.js',
  ]) {
    const src = read(file);
    assert.ok(/index:\s*false/.test(src), `${file} must be noindex`);
  }
});

test('Quill listing cards do not pollute canonicals with ?returnPage= query params', () => {
  const src = read('src/app/quill/QuillClientPage.js');
  assert.equal(src.includes('?returnPage='), false);
});

test('Blog and DevFolio server pages render client content directly without Suspense loading-state bailout', () => {
  const blogPage = read('src/app/blog/page.js');
  const blogClient = read('src/app/blog/TechBlogClient.jsx');
  assert.equal(blogPage.includes('<Suspense'), false);
  assert.equal(blogPage.includes('/blog/feed.xml'), false);
  assert.equal(blogClient.includes('useSearchParams'), false);

  const devPage = read('src/app/devfolio/page.js');
  const devClient = read('src/app/devfolio/DevfolioClient.js');
  assert.equal(devPage.includes('<Suspense'), false);
  assert.equal(devClient.includes('useSearchParams'), false);
});

test('Blog and DevFolio detail pages enforce published status and ObjectId -> slug redirects', () => {
  const blogDetail = read('src/app/blog/[blog_id]/page.js');
  assert.ok(blogDetail.includes("status: 'published'"));
  assert.ok(blogDetail.includes('permanentRedirect'));

  const devDetail = read('src/app/devfolio/[id]/page.js');
  assert.ok(devDetail.includes("status: 'published'"));
  assert.ok(devDetail.includes('permanentRedirect'));
});

test('resolveBookRoute redirects ObjectId to percent-encoded Tamil slug when slug exists', async () => {
  const deps = {
    byId: async (id) => (id === '67cdd38a1cf072aef6104ec3' ? { _id: id, slug: 'ஆண்டெனா-மீதமர்ந்த-காக்கை' } : null),
    bySlug: async () => null,
    byHistory: async () => null,
  };
  const res = await resolveBookRoute('67cdd38a1cf072aef6104ec3', deps);
  assert.deepEqual(res, {
    action: 'redirect',
    to: `/spotlight/${encodeURIComponent('ஆண்டெனா-மீதமர்ந்த-காக்கை')}`,
  });

  const legacyNoSlug = await resolveBookRoute('67cdd38a1cf072aef6104ec3', {
    ...deps,
    byId: async (id) => ({ _id: id }),
  });
  assert.equal(legacyNoSlug.action, 'render');
  assert.equal(legacyNoSlug.via, 'objectId');
});

test('Spotlight detail page never uses raw params.id as canonical', () => {
  const src = read('src/app/spotlight/[id]/page.js');
  assert.equal(src.includes('/spotlight/${params.id}'), false);
  assert.ok(src.includes('encodeSlugForUrl(book.slug)'));
});

test('Two distinct Tamil poems receive distinct canonical URLs', () => {
  const a = buildWritingMetadata({
    _id: '1', title: 'நிலா', slug: 'நிலா', status: 'published', language: 'Tamil', category: 'poem', body: 'வரி',
  });
  const b = buildWritingMetadata({
    _id: '2', title: 'மழை', slug: 'மழை', status: 'published', language: 'Tamil', category: 'poem', body: 'வரி',
  });
  assert.notEqual(a.alternates.canonical, b.alternates.canonical);
  assert.equal(a.alternates.canonical, 'https://www.ajithkumarr.com/quill/' + encodeURIComponent('நிலா'));
  assert.equal(b.alternates.canonical, 'https://www.ajithkumarr.com/quill/' + encodeURIComponent('மழை'));
});
