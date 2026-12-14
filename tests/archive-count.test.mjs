import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatArchiveCount, ARCHIVE_COUNT_FALLBACK } from '../src/lib/public/archive-count.js';

test('rounds down to the hundred with a plus', () => {
  assert.equal(formatArchiveCount(3779), '3,700+');
  assert.equal(formatArchiveCount(3800), '3,800+');
  assert.equal(formatArchiveCount(12345), '12,300+');
});

test('falls back when the count is missing or implausibly small', () => {
  const fb = `${ARCHIVE_COUNT_FALLBACK.toLocaleString('en-US')}+`;
  assert.equal(formatArchiveCount(null), fb);
  assert.equal(formatArchiveCount(undefined), fb);
  assert.equal(formatArchiveCount(42), fb);
  assert.equal(formatArchiveCount(NaN), fb);
});
