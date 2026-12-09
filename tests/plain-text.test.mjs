import test from 'node:test';
import assert from 'node:assert/strict';
import { toPlainText, toSnippet } from '../src/lib/public/plain-text.js';

test('toPlainText strips Markdown and HTML the CMS stores', () => {
  assert.equal(
    toPlainText("# The Human API\n\n*A socialist* **developer's** guide with [links](https://x.y) and `code`.\n- item\n> quote"),
    "The Human API A socialist developer's guide with links and code. item quote",
  );
  assert.equal(toPlainText('<p>Hi &amp; <strong>bye</strong></p>'), 'Hi & bye');
  assert.equal(toPlainText('snake_case_name and 2*3*4'), 'snake_case_name and 2*3*4');
  assert.equal(toPlainText(null), '');
});

test('toSnippet drops a leading copy of the title and cuts at a word boundary', () => {
  const s = toSnippet('## How We Built Recipe Hub: Architecture\n\nWhen I started building ' + 'word '.repeat(60), {
    title: 'How We Built Recipe Hub',
  });
  assert.ok(s.startsWith('Architecture When I started'), s);
  assert.ok(s.length <= 158 && s.endsWith('…'));
  assert.equal(toSnippet('Short.'), 'Short.');
  assert.equal(toSnippet('தமிழ் கவிதை '.repeat(40)).length <= 158, true);
});
