import { source } from '@/lib/source';
import { absoluteDocsUrl } from '@/lib/shared';
import { llms } from 'fumadocs-core/source';
import type * as PageTree from 'fumadocs-core/page-tree';

export const revalidate = false;

// Page URLs in the tree are relative to basePath, so llms() would write
// links like /learn/... that 404 on the live site.
function withAbsoluteUrls<T extends PageTree.Node>(node: T): T {
  if (node.type === 'page') return { ...node, url: absoluteDocsUrl(node.url) };
  if (node.type === 'folder') {
    return {
      ...node,
      index: node.index && withAbsoluteUrls(node.index),
      children: node.children.map(withAbsoluteUrls),
    };
  }
  return node;
}

const absoluteSource: typeof source = {
  ...source,
  getPageTree(lang) {
    const tree = source.getPageTree(lang);
    return { ...tree, children: tree.children.map(withAbsoluteUrls) };
  },
};

export function GET() {
  return new Response(llms(absoluteSource).index());
}
