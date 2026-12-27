import { source } from '@/lib/source';
import { getSectionTabs } from '@/lib/section-tabs';
import { baseOptions } from '@/lib/layout.shared';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';

export default function Layout({ children }: { children: React.ReactNode }) {
  const tree = source.getPageTree();

  return (
    <DocsLayout tree={tree} tabMode="top" tabs={getSectionTabs(tree)} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
