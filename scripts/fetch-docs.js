#!/usr/bin/env node

/**
 * Fetches documentation from github.com/modelhop/docs at build time.
 * Downloads the repo archive and extracts markdown files into .content/
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DOCS_REPO = 'modelhop/docs';
const BRANCH = 'main';
const CONTENT_DIR = path.join(__dirname, '..', '.content');

function fetch(url) {
  return new Promise((resolve, reject) => {
    const get = (u) => {
      https.get(u, { headers: { 'User-Agent': 'modelhop-website' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return get(res.headers.location);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${u}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      }).on('error', reject);
    };
    get(url);
  });
}

async function main() {
  console.log(`Fetching docs from ${DOCS_REPO}@${BRANCH}...`);

  // Clean and recreate content dir
  if (fs.existsSync(CONTENT_DIR)) {
    fs.rmSync(CONTENT_DIR, { recursive: true });
  }
  fs.mkdirSync(CONTENT_DIR, { recursive: true });

  // Download tarball
  const tarballUrl = `https://api.github.com/repos/${DOCS_REPO}/tarball/${BRANCH}`;
  const tarball = await fetch(tarballUrl);

  // Write to temp file and extract
  const tmpFile = path.join(CONTENT_DIR, '_archive.tar.gz');
  fs.writeFileSync(tmpFile, tarball);

  execSync(`tar xzf _archive.tar.gz --strip-components=1`, { cwd: CONTENT_DIR });
  fs.unlinkSync(tmpFile);

  // List extracted files
  const files = [];
  function walk(dir, prefix = '') {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), `${prefix}${entry.name}/`);
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.json')) {
        files.push(`${prefix}${entry.name}`);
      }
    }
  }
  walk(CONTENT_DIR);

  console.log(`Fetched ${files.length} files:`);
  files.forEach((f) => console.log(`  ${f}`));
}

main().catch((err) => {
  console.error('Failed to fetch docs:', err.message);
  process.exit(1);
});
