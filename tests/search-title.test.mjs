import test from 'node:test';
import assert from 'node:assert/strict';
import { searchTitle, isGenericTitle, resolveWritingSeo, countGraphemes } from '../src/lib/content-contract/index.js';
import { buildWritingJsonLd } from '../src/lib/content-contract/structured-data.js';

test('generic and punctuation-only titles are detected; real titles are not', () => {
  for (const t of ['சிறுகதை', 'கவிதை', 'கட்டுரை.', ',', '!', '?', '', '💙']) assert.equal(isGenericTitle(t), true, t);
  for (const t of ['நித்தியா', 'காதலோடு ஒரு கொலை!', 'Hello']) assert.equal(isGenericTitle(t), false, t);
});

test('a generic title becomes "opening words – label"; real and custom titles are kept', () => {
  const doc = { title: 'சிறுகதை', category: 'short story', body: 'எல்லா மௌனமும் பொருள் குறித்தனவே! இரண்டாம் வரி.' };
  assert.equal(searchTitle(doc), 'எல்லா மௌனமும் பொருள் குறித்தனவே! – சிறுகதை');
  assert.equal(searchTitle({ ...doc, title: '!', category: 'short writings' }), 'எல்லா மௌனமும் பொருள் குறித்தனவே! – குறுங்கவிதை');
  assert.equal(searchTitle({ ...doc, title: 'நித்தியா' }), 'நித்தியா');
  assert.equal(searchTitle({ ...doc, seo: { title: 'Custom' } }), 'Custom');
  const long = searchTitle({ title: 'கவிதை', category: 'poem', body: 'சொல் '.repeat(40) });
  assert.ok(countGraphemes(long) <= 45 + countGraphemes(' – கவிதை'), long);
  assert.equal(searchTitle({ title: 'கவிதை', category: 'poem', body: '' }), 'கவிதை');
});

test('short stories are ShortStory with a readable genre and a distinct headline', () => {
  const doc = { title: 'சிறுகதை', slug: 'சிறுகதை-1', status: 'published', category: 'short story', language: 'Tamil', body: 'ஒரு பூ உதிர ஒரு பூ மலரும்.' };
  const seo = resolveWritingSeo(doc);
  assert.equal(seo.schemaType, 'ShortStory');
  const ld = buildWritingJsonLd(doc, seo, { authorName: 'Ajithkumar R' });
  assert.equal(ld['@type'], 'ShortStory');
  assert.equal(ld.genre, 'Short story');
  assert.equal(ld.headline, 'ஒரு பூ உதிர ஒரு பூ மலரும். – சிறுகதை');
  assert.equal(resolveWritingSeo({ ...doc, category: 'poem' }).schemaType, 'CreativeWork');
});
