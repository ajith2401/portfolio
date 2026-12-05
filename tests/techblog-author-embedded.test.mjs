// TechBlog.author is an embedded { name, email, bio } object, not a reference. Selecting `author.name`
// and also calling populate('author') makes MongoDB reject the projection ("Path collision at author"),
// which left the /blog server list, category pages and search without any posts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : /\.(m?js|jsx)$/.test(n) ? [p] : [];
});

test('TechBlog author is embedded, so nothing populates it', () => {
  const model = readFileSync(join(root, 'src/models/techblog.model.js'), 'utf8');
  const author = model.slice(model.indexOf('author: {'), model.indexOf('author: {') + 400);
  assert.equal(/ref:\s*['"]/.test(author.split(/\n {2}\},?\n/)[0]), false, 'author must stay an embedded object');
  const offenders = walk(join(root, 'src')).filter((f) => {
    const s = readFileSync(f, 'utf8');
    return s.includes('TechBlog') && /\.populate\(\s*['"]author['"]/.test(s);
  });
  assert.deepEqual(offenders.map((f) => f.slice(root.length)), []);
});
