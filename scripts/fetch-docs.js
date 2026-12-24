#!/usr/bin/env node

/**
 * Fetches documentation from github.com/modelhop/docs at build time.
 * Downloads the repo archive and extracts it into .content/
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DOCS_REPO = 'modelhop/docs';
const BRANCH = 'main';
// Served without the API's rate limit, which shared build machines can exhaust
const ARCHIVE_URL = `https://codeload.github.com/${DOCS_REPO}/tar.gz/refs/heads/${BRANCH}`;
const CONTENT_DIR = path.join(__dirname, '..', '.content');
const DOWNLOAD_TIMEOUT_MS = 60_000;

/** Replaces `contentDir` with the archive at `url`. Leaves it untouched on failure. */
async function fetchDocs({ url = ARCHIVE_URL, contentDir = CONTENT_DIR } = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const archive = Buffer.from(await res.arrayBuffer());

  const stagingDir = `${contentDir}-staging`;
  try {
    fs.rmSync(stagingDir, { recursive: true, force: true });
    fs.mkdirSync(stagingDir, { recursive: true });
    execFileSync('tar', ['xzf', '-', '--strip-components=1'], { cwd: stagingDir, input: archive, stdio: 'pipe' });
    if (!fs.existsSync(path.join(stagingDir, 'navigation.json'))) {
      throw new Error('The docs archive has no navigation.json');
    }
    fs.rmSync(contentDir, { recursive: true, force: true });
    fs.renameSync(stagingDir, contentDir);
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log(`Fetching docs from ${DOCS_REPO}@${BRANCH}...`);
  await fetchDocs();
  const files = fs.readdirSync(CONTENT_DIR, { recursive: true }).filter((f) => /\.(md|json)$/.test(f));
  console.log(`Fetched ${files.length} files:`);
  files.forEach((f) => console.log(`  ${f}`));
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Failed to fetch docs:', err.cause ? `${err.message} (${err.cause.message})` : err.message);
    process.exit(1);
  });
}

module.exports = { fetchDocs };
