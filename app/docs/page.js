import { notFound } from 'next/navigation';
import { getDocBySlug } from '../../lib/docs';
import DocView from './doc-view';

export const metadata = {
  title: 'Documentation',
  description: 'Multi-account LLM proxy with automatic rate-limit rotation and pluggable layers.',
};

export default function DocsIndex() {
  const doc = getDocBySlug('');
  if (!doc) notFound();
  return <DocView doc={doc} />;
}
