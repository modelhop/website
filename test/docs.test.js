const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { after, before, test } = require('node:test');

let dir;
let docs;

before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-'));
  process.chdir(dir); // Content is resolved from the working directory
  docs = require('../lib/docs');
});
after(() => {
  process.chdir(__dirname);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('is empty before the docs are fetched', () => {
  assert.deepEqual(docs.getNavigation(), { navigation: [] });
  assert.deepEqual(docs.getAllDocs(), []);
  assert.equal(docs.getDocBySlug(''), null);
});

test('reads navigation and docs, ordered and with fallbacks', () => {
  const write = (name, content) => {
    const file = path.join(dir, '.content', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write('navigation.json', '{"navigation":[{"group":"A","pages":[]}]}');
  write('guides/plain.md', 'No front matter');
  write('index.md', '---\ntitle: Home\nslug: /\norder: 0\n---\nHello');

  assert.equal(docs.getNavigation().navigation[0].group, 'A');
  assert.deepEqual(docs.getAllDocs().map((d) => [d.slug, d.title]), [['/', 'Home'], ['/guides/plain', 'plain']]);
  assert.equal(docs.getDocBySlug('').content.trim(), 'Hello');
  assert.equal(docs.getDocBySlug('guides/plain').file, 'guides/plain.md');
  assert.equal(docs.getDocBySlug('missing'), null);
});
