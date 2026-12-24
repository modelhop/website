const { Marked } = require('marked');

/** Maps a docs slug to its path on this site. */
function docHref(slug) {
  return slug === '/' ? '/docs' : `/docs${slug}`;
}

/** Same anchors as GitHub, so links work in both places. */
function slugifyHeading(text) {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}

/**
 * Renders a doc to HTML. Docs link to each other by slug (`/guides/layers`),
 * so links to one of `slugs` are rewritten to where this site serves it.
 */
function renderMarkdown(doc, slugs) {
  const usedIds = new Set();
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        // The text renderer drops link targets but escapes entities, which slugs omit anyway
        const text = this.parser.parseInline(tokens, this.parser.textRenderer).replace(/&(#39|\w+);/g, '');
        const base = slugifyHeading(text);
        let id = base;
        for (let n = 1; usedIds.has(id); n++) id = `${base}-${n}`;
        usedIds.add(id);
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
    walkTokens(token) {
      if (token.type !== 'link') return;
      const [, slug, hash] = token.href.match(/^([^#]*)(#.*)?$/);
      if (slugs.includes(slug)) token.href = docHref(slug) + (hash || '');
    },
    hooks: {
      // Wide content scrolls inside its own box, which needs to be focusable
      postprocess: (html) => html
        .replace(/<table(?=[\s>])/g, '<div class="table-scroll" tabindex="0" role="group" aria-label="Table"><table')
        .replaceAll('</table>', '</table></div>')
        .replaceAll('<pre>', '<pre tabindex="0">'),
    },
  });

  // The page already shows the title from the front matter
  const [firstLine, ...rest] = doc.content.trimStart().split('\n');
  const content = firstLine.trim() === `# ${doc.title}` ? rest.join('\n') : doc.content;
  return marked.parse(content);
}

module.exports = { docHref, renderMarkdown };
