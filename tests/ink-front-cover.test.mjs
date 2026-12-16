import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontCover } from '../src/lib/ink/book-cover.js';

const BASE = 'https://res.cloudinary.com/dk5p5vrwa/image/upload';

test('crops a known wraparound scan to its front half', () => {
  assert.equal(
    frontCover(`${BASE}/v1741197446/books/syxyyt3giwcoeq5m1wds.jpg`),
    `${BASE}/c_crop,g_east,w_0.5,h_1.0/v1741197446/books/syxyyt3giwcoeq5m1wds.jpg`,
  );
});

test('leaves other covers, already-cropped URLs and non-strings alone', () => {
  const other = `${BASE}/v1/books/someNewFrontOnlyCover.jpg`;
  assert.equal(frontCover(other), other);
  const cropped = `${BASE}/c_crop,g_east,w_0.5,h_1.0/v1/books/aznatozjb3eaqfavh3nb.jpg`;
  assert.equal(frontCover(cropped), cropped);
  assert.equal(frontCover('https://example.com/books/aznatozjb3eaqfavh3nb.jpg'), 'https://example.com/books/aznatozjb3eaqfavh3nb.jpg');
  assert.equal(frontCover(undefined), undefined);
});
