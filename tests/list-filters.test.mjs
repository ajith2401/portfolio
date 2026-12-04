// Filters for the public lists: category case (the /quill bug), sort whitelist, dates and safe paging/search.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WRITING_CATEGORIES,
  normalizeWritingCategory,
  writingCategoryLabel,
  normalizeWritingSort,
  writingSortSpec,
  parseDay,
} from '../src/lib/writing-categories.js';
import { parsePage, parseLimit, escapeRegex, parseSearch } from '../src/lib/public/list-params.js';

test('UI labels and old links map to the lowercase values stored in MongoDB', () => {
  assert.equal(normalizeWritingCategory('Poem'), 'poem');
  assert.equal(normalizeWritingCategory('Short Story'), 'short story');
  assert.equal(normalizeWritingCategory('short-story'), 'short story');
  assert.equal(normalizeWritingCategory('  LETTER '), 'letter');
  assert.equal(normalizeWritingCategory('All Writings'), null);
  assert.equal(normalizeWritingCategory(''), null);
  assert.equal(normalizeWritingCategory(undefined), null);
  assert.equal(normalizeWritingCategory('not-a-category'), null);
  assert.equal(normalizeWritingCategory({ $ne: 1 }), null);
});

test('every dropdown option is a value the Writing model accepts', () => {
  const modelEnum = ['philosophy', 'poem', 'article', 'short story', 'short writings', 'politics', 'cinema', 'letter', 'joke'];
  assert.deepEqual(WRITING_CATEGORIES.map((c) => c.value).sort(), [...modelEnum].sort());
  for (const c of WRITING_CATEGORIES) assert.equal(normalizeWritingCategory(c.label), c.value);
  assert.equal(writingCategoryLabel('short story'), 'Short Story');
});

test('sort keys are whitelisted and default to newest published', () => {
  assert.equal(normalizeWritingSort('rating'), 'rating');
  assert.equal(normalizeWritingSort('$where'), 'date');
  assert.deepEqual(writingSortSpec('date'), { publishedAt: -1, createdAt: -1 });
  assert.deepEqual(writingSortSpec('oldest'), { publishedAt: 1, createdAt: 1 });
  assert.deepEqual(writingSortSpec('nonsense'), { publishedAt: -1, createdAt: -1 });
});

test('dates parse only as YYYY-MM-DD day boundaries in UTC', () => {
  assert.equal(parseDay('2024-02-03').toISOString(), '2024-02-03T00:00:00.000Z');
  assert.equal(parseDay('2024-02-03', true).toISOString(), '2024-02-03T23:59:59.999Z');
  assert.equal(parseDay('2024-13-40'), null);
  assert.equal(parseDay('yesterday'), null);
  assert.equal(parseDay(''), null);
});

test('paging never produces a negative skip, NaN or an unbounded limit', () => {
  assert.equal(parsePage('-1'), 1);
  assert.equal(parsePage('0'), 1);
  assert.equal(parsePage('abc'), 1);
  assert.equal(parsePage(null), 1);
  assert.equal(parsePage('3'), 3);
  assert.equal(parsePage('99999999'), 10000);
  assert.equal(parseLimit('100000'), 50);
  assert.equal(parseLimit('x', 9), 9);
  assert.equal(parseLimit('0', 9), 9);
});

test('search text is matched literally, so "(" or ".*" cannot break or widen the query', () => {
  assert.doesNotThrow(() => new RegExp(escapeRegex('('), 'i'));
  assert.ok(new RegExp(escapeRegex('c++'), 'i').test('C++ tips'));
  assert.ok(!new RegExp(escapeRegex('.*'), 'i').test('anything'));
  assert.equal(parseSearch('  react  '), 'react');
  assert.equal(parseSearch('x'.repeat(500)).length, 100);
});
