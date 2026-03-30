import { getNavigation, getAllDocs, getDocBySlug } from '../../../lib/docs';
import { marked } from 'marked';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  const docs = getAllDocs();
  return docs
    .filter((doc) => doc.slug !== '/')
    .map((doc) => ({
      slug: doc.slug.replace(/^\//, '').split('/'),
    }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const slugPath = Array.isArray(slug) ? slug.join('/') : '';
  const doc = getDocBySlug(slugPath);
  if (!doc) return {};
  return {
    title: doc.title,
    description: doc.description,
  };
}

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

export default async function DocPage({ params }) {
  const { slug } = await params;
  const slugPath = Array.isArray(slug) ? slug.join('/') : '';
  const doc = getDocBySlug(slugPath);

  if (!doc) notFound();

  const nav = getNavigation();
  const html = marked(doc.content);

  return (
    <div className="docs-layout">
      <Sidebar navigation={nav.navigation} currentSlug={doc.slug} />
      <main className="main-content">
        <article className="doc-content">
          <h1>{doc.title}</h1>
          {doc.description && <p className="doc-description">{doc.description}</p>}
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </main>
    </div>
  );
}
