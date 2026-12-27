import Link from 'next/link';
import { DocsBody, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { entryDocsPath } from '@/lib/shared';

export default function NotFound() {
  return (
    <DocsPage>
      <DocsTitle>Page not found</DocsTitle>
      <DocsBody>
        <p>
          No docs page has this address. Search, or start at{' '}
          <Link href={entryDocsPath}>What PermaPress is</Link>.
        </p>
      </DocsBody>
    </DocsPage>
  );
}
