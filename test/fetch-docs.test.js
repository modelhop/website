const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { fetchDocs } = require('../scripts/fetch-docs');

async function setup(t, respond) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fetch-docs-'));
  const server = http.createServer(respond(dir));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const contentDir = path.join(dir, '.content');
  fs.mkdirSync(contentDir);
  fs.writeFileSync(path.join(contentDir, 'old.md'), 'old');
  return { contentDir, url: `http://127.0.0.1:${server.address().port}/archive` };
}

function archive(dir, files) {
  const root = path.join(dir, 'docs-main');
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }
  return execFileSync('tar', ['czf', '-', '-C', dir, 'docs-main']);
}

test('replaces the content with the downloaded docs', async (t) => {
  const { contentDir, url } = await setup(t, (dir) => (req, res) => {
    res.end(archive(dir, { 'navigation.json': '{}', 'guides/a.md': 'new' }));
  });
  await fetchDocs({ url, contentDir });
  assert.deepEqual(fs.readdirSync(contentDir).sort(), ['guides', 'navigation.json']);
  assert.equal(fs.readFileSync(path.join(contentDir, 'guides/a.md'), 'utf8'), 'new');
});

for (const [name, respond] of [
  ['the download fails', () => (req, res) => res.writeHead(500).end()],
  ['the archive is corrupt', () => (req, res) => res.end('not a tarball')],
  ['the archive has no navigation', (dir) => (req, res) => res.end(archive(dir, { 'a.md': 'x' }))],
]) {
  test(`keeps the previous content when ${name}`, async (t) => {
    const { contentDir, url } = await setup(t, respond);
    await assert.rejects(fetchDocs({ url, contentDir }));
    assert.deepEqual(fs.readdirSync(contentDir), ['old.md']);
    assert.deepEqual(fs.readdirSync(path.dirname(contentDir)).filter((f) => f.includes('staging')), []);
  });
}
