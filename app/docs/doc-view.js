import { getNavigation, getAllDocs } from '../../lib/docs';
import { docHref, renderMarkdown } from '../../lib/render';

function NavigationLinks({ navigation, currentSlug }) {
  return navigation.map((group) => (
    <div key={group.group} className="sidebar-group">
      <div className="sidebar-group-title">{group.group}</div>
      {group.pages.map((page) => {
        const isActive = page.slug === currentSlug;
        return (
          <a
            key={page.slug}
            href={docHref(page.slug)}
            className={`sidebar-link${isActive ? ' active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            {page.title}
          </a>
        );
      })}
    </div>
  ));
}

export default function DocView({ doc }) {
  const { navigation } = getNavigation();
  const html = renderMarkdown(doc, getAllDocs().map(({ slug }) => slug));
  const links = <NavigationLinks navigation={navigation} currentSlug={doc.slug} />;

  return (
    <div className="docs-layout">
      <a href="#content" className="skip-link">Skip to content</a>
      {/* Only one of the two is displayed, depending on the screen width */}
      <nav className="sidebar" aria-label="Documentation">
        <a href="/docs" className="sidebar-logo">ModelHop</a>
        {links}
      </nav>
      <nav className="mobile-nav" aria-label="Documentation">
        <a href="/docs" className="mobile-nav-logo">ModelHop</a>
        <details>
          <summary>Menu</summary>
          <div className="mobile-nav-links">{links}</div>
        </details>
      </nav>
      <main id="content" className="main-content" tabIndex={-1}>
        <article className="doc-content">
          <h1>{doc.title}</h1>
          {doc.description && <p className="doc-description">{doc.description}</p>}
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </main>
    </div>
  );
}
