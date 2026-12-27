import type * as PageTree from 'fumadocs-core/page-tree';
import type { LayoutTab } from 'fumadocs-ui/layouts/shared';
import {
  isSectionKey,
  sectionDocsPath,
  type SectionKey,
} from './shared';

function sectionKeyFromFolder(folder: PageTree.Folder): SectionKey | null {
  const ref = folder.$ref;
  if (!ref) return null;
  const section = ref.split('/')[0];
  return isSectionKey(section) ? section : null;
}

export function getSectionTabs(tree: PageTree.Root): LayoutTab[] {
  const tabs: LayoutTab[] = [];

  function walk(node: PageTree.Root | PageTree.Folder) {
    for (const child of node.children) {
      if (child.type !== 'folder') continue;
      if (child.root) {
        const section = sectionKeyFromFolder(child);
        if (section) {
          tabs.push({
            title: child.name,
            icon: child.icon,
            description: child.description,
            url: sectionDocsPath(section),
            $folder: child,
          });
        }
      }
      walk(child);
    }
  }

  walk(tree);
  if (tree.fallback) walk(tree.fallback);

  return tabs;
}
