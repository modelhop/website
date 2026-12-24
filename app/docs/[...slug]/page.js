import { notFound } from 'next/navigation';
import { getAllDocs, getDocBySlug } from '../../../lib/docs';
import DocView from '../doc-view';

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

export default async function DocPage({ params }) {
  const { slug } = await params;
  const slugPath = Array.isArray(slug) ? slug.join('/') : '';
  const doc = getDocBySlug(slugPath);

  if (!doc) notFound();

  return <DocView doc={doc} />;
}
