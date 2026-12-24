const assert = require('node:assert/strict');
const { test } = require('node:test');
const { renderMarkdown } = require('../lib/render');

const doc = (content, title = 'Title') => ({ title, content });
const slugs = ['/', '/guides/layers'];

test('links between docs pages point below /docs', () => {
  const html = renderMarkdown(doc('[a](/guides/layers) [b](/guides/layers#order) [c](/)'), slugs);
  assert.match(html, /href="\/docs\/guides\/layers"/);
  assert.match(html, /href="\/docs\/guides\/layers#order"/);
  assert.match(html, /href="\/docs"/);
});

test('other links are left alone', () => {
  const html = renderMarkdown(doc('[a](https://example.com/guides/layers) [b](#here) [c](/unknown)'), slugs);
  assert.match(html, /href="https:\/\/example.com\/guides\/layers"/);
  assert.match(html, /href="#here"/);
  assert.match(html, /href="\/unknown"/);
});

test('headings get stable, unique anchors', () => {
  const html = renderMarkdown(doc('## Layer requirements\n\n## GET /\n\n## `code` & more\n\n## Layer requirements'), slugs);
  assert.match(html, /<h2 id="layer-requirements">Layer requirements<\/h2>/);
  assert.match(html, /<h2 id="get-">GET \/<\/h2>/);
  assert.match(html, /<h2 id="code--more"><code>code<\/code> &amp; more<\/h2>/);
  assert.match(html, /<h2 id="layer-requirements-1">/);
});

test('a leading heading that repeats the page title is dropped', () => {
  assert.doesNotMatch(renderMarkdown(doc('\n# Title\n\nText'), slugs), /<h1/);
  assert.match(renderMarkdown(doc('# Something else\n\nText'), slugs), /<h1/);
});

test('tables and code blocks can be scrolled with the keyboard', () => {
  const html = renderMarkdown(doc('| a |\n|---|\n| b |\n\n```\ncode\n```'), slugs);
  assert.match(html, /<div class="table-scroll" tabindex="0"[^>]*><table>/);
  assert.match(html, /<pre tabindex="0"><code>/);
});

test('anchors stay unique and ignore link targets', () => {
  const html = renderMarkdown(doc('## Foo\n\n## Foo\n\n## Foo-1\n\n## See [layers](/guides/layers)'), slugs);
  const ids = [...html.matchAll(/ id="([^"]*)"/g)].map(([, id]) => id);
  assert.deepEqual(ids, ['foo', 'foo-1', 'foo-1-1', 'see-layers']);
});

test('raw HTML tables are wrapped like Markdown tables', () => {
  const html = renderMarkdown(doc('<table align="left"><tr><td>a</td></tr></table>'), slugs);
  assert.match(html, /<div class="table-scroll"[^>]*><table align="left">.*<\/table><\/div>/);
});
