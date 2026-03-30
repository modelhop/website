const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const CONTENT_DIR = path.join(process.cwd(), '.content');

function getNavigation() {
  const navPath = path.join(CONTENT_DIR, 'navigation.json');
  if (!fs.existsSync(navPath)) return { navigation: [] };
  return JSON.parse(fs.readFileSync(navPath, 'utf8'));
}

function getAllDocs() {
  const docs = [];

  function walk(dir, prefix = '') {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), `${prefix}${entry.name}/`);
      } else if (entry.name.endsWith('.md')) {
        const filePath = path.join(dir, entry.name);
        const raw = fs.readFileSync(filePath, 'utf8');
        const { data, content } = matter(raw);
        docs.push({
          slug: data.slug || `/${prefix}${entry.name.replace(/\.md$/, '')}`,
          title: data.title || entry.name.replace(/\.md$/, ''),
          description: data.description || '',
          order: data.order ?? 99,
          content,
          file: `${prefix}${entry.name}`,
        });
      }
    }
  }

  walk(CONTENT_DIR);
  return docs.sort((a, b) => a.order - b.order);
}

function getDocBySlug(slug) {
  const docs = getAllDocs();
  const normalizedSlug = slug === '' ? '/' : `/${slug}`;
  return docs.find((d) => d.slug === normalizedSlug) || null;
}

function slugToSegments(slug) {
  if (slug === '/') return [];
  return slug.replace(/^\//, '').split('/');
}

module.exports = { getNavigation, getAllDocs, getDocBySlug, slugToSegments };
