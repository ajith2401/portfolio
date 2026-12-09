import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLlmsTxt } from '../src/lib/public/llms-txt.js';
import { PROFILE_FAQ, faqPageJsonLd } from '../src/lib/public/profile-faq.js';

test('llms.txt follows the llmstxt.org shape and lists published content with absolute URLs', () => {
  const txt = buildLlmsTxt({
    projects: [{ title: 'Aham — Daily Ritual', slug: 'aham-daily-ritual-for-couples', shortDescription: 'A couples\napp' }, { title: 'no slug' }],
    posts: [{ title: 'Hooks', slug: 'react-hooks', excerpt: 'e' }],
  });
  const lines = txt.split('\n');
  assert.equal(lines[0], '# Ajithkumar R');
  assert.match(lines[2], /^> .*applied AI engineer/);
  assert.ok(txt.includes('- [Aham — Daily Ritual](https://www.ajithkumarr.com/devfolio/aham-daily-ritual-for-couples): A couples app'));
  assert.ok(txt.includes('(https://www.ajithkumarr.com/blog/react-hooks)'));
  assert.equal(txt.includes('no slug'), false);
  assert.equal(/@gmail\.com/.test(txt), false, 'no personal email');
});

test('llms.txt still has the profile when the database is unavailable', () => {
  const txt = buildLlmsTxt();
  assert.ok(txt.includes('## Profile') && txt.includes('## Quick answers'));
  assert.equal(txt.includes('## Engineering projects'), false);
});

test('FAQPage JSON-LD mirrors the visible quick answers', () => {
  const ld = faqPageJsonLd();
  assert.equal(ld['@type'], 'FAQPage');
  assert.deepEqual(ld.mainEntity.map((q) => q.name), PROFILE_FAQ.map((f) => f.q));
  assert.ok(ld.mainEntity.every((q) => q.acceptedAnswer.text.length > 40));
});

test('experience: LinkedIn roles, current role first, years counted like LinkedIn', async () => {
  const { EXPERIENCE, fullTimeYears } = await import('../src/lib/public/profile-faq.js');
  assert.equal(EXPERIENCE[0].org, 'Accel4 Inc');
  assert.equal(EXPERIENCE[0].end, null);
  // Sep 2022 - Apr 2023, Apr - Aug 2023, Jan 2024 - Jun 2025, Jun 2025 - Dec 2026 = 48 distinct months
  assert.equal(fullTimeYears(new Date(Date.UTC(2026, 11, 10))), 4);
  assert.equal(fullTimeYears(new Date(Date.UTC(2026, 4, 15))), 3);
  const txt = buildLlmsTxt();
  assert.ok(txt.includes('- Software Engineer, Accel4 Inc (Full-time, Jun 2025 – Present, Remote)'));
  assert.ok(txt.includes('- Tech Intern, Government of Tamil Nadu (Internship, Mar 2022 – Aug 2022'));
});

test('collection JSON-LD lists the visible items in order with absolute URLs', async () => {
  const { buildCollectionJsonLd } = await import('../src/lib/public/collection-jsonld.js');
  const ld = buildCollectionJsonLd({
    path: '/quill', name: 'Quill', description: 'd',
    items: [{ path: '/quill/%E0%AE%95', name: 'க' }, { path: '/quill/b', name: 'B' }],
  });
  assert.equal(ld['@type'], 'CollectionPage');
  assert.equal(ld.mainEntity.numberOfItems, 2);
  assert.deepEqual(ld.mainEntity.itemListElement.map((x) => [x.position, x.url]), [
    [1, 'https://www.ajithkumarr.com/quill/%E0%AE%95'],
    [2, 'https://www.ajithkumarr.com/quill/b'],
  ]);
});

test('llms.txt lists featured stories with encoded Tamil URLs and plain-text notes', async () => {
  const { buildLlmsTxt } = await import('../src/lib/public/llms-txt.js');
  const txt = buildLlmsTxt({
    stories: [{ title: 'நித்தியா', slug: 'நித்தியா', seo: { description: '**காதல்** பற்றிய கதை' } }],
    posts: [{ title: 'Recipe Hub', slug: 'r', excerpt: '## Recipe Hub\n\nHow we **built** it' }],
  });
  assert.match(txt, /## Featured Tamil short stories\n- \[நித்தியா\]\(https:\/\/www\.ajithkumarr\.com\/quill\/%E0%AE%A8[^)]*\): காதல் பற்றிய கதை/);
  assert.match(txt, /\[Recipe Hub\]\(https:\/\/www\.ajithkumarr\.com\/blog\/r\): How we built it/);
});
