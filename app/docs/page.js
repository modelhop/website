import { getNavigation, getDocBySlug } from '../../lib/docs';
import { marked } from 'marked';

export const metadata = {
  title: 'Documentation',
  description: 'Multi-account LLM proxy with automatic rate-limit rotation and pluggable layers.',
};

function Sidebar({ navigation, currentSlug }) {
  return (
    <aside className="sidebar">
      <a href="/docs" className="sidebar-logo">ModelHop</a>
      {navigation.map((group) => (
        <div key={group.group} className="sidebar-group">
          <div className="sidebar-group-title">{group.group}</div>
          {group.pages.map((page) => {
            const href = page.slug === '/' ? '/docs' : `/docs${page.slug}`;
            const isActive = page.slug === currentSlug;
            return (
              <a
                key={page.slug}
                href={href}
                className={`sidebar-link${isActive ? ' active' : ''}`}
              >
                {page.title}
              </a>
            );
          })}
        </div>
      ))}
    </aside>
  );
}

export default function DocsIndex() {
  const doc = getDocBySlug('');
  const nav = getNavigation();
  const html = doc ? marked(doc.content) : '<p>No documentation found.</p>';

  return (
    <div className="docs-layout">
      <Sidebar navigation={nav.navigation} currentSlug="/" />
      <main className="main-content">
        <article className="doc-content">
          <h1>{doc?.title || 'ModelHop'}</h1>
          {doc?.description && <p className="doc-description">{doc.description}</p>}
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </main>
    </div>
  );
}
