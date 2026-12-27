import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute } from '@/lib/shared';

// request.nextUrl.pathname has basePath (/docs) removed, so these patterns
// start at the page slug.
const { rewrite: rewriteDocs } = rewritePath(
  '{/*path}',
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  '{/*path}.md',
  `${docsContentRoute}{/*path}/content.md`,
);

// Clone nextUrl so the rewrite target keeps basePath.
function rewriteTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

export default function proxy(request: NextRequest) {
  const result = rewriteSuffix(request.nextUrl.pathname);
  if (result) return rewriteTo(request, result);

  if (isMarkdownPreferred(request)) {
    const result = rewriteDocs(request.nextUrl.pathname);
    if (result) return rewriteTo(request, result);
  }

  return NextResponse.next();
}

export const config = {
  // Docs pages only: skip Next internals, API and generated routes, and
  // files in public/ (anything with an extension other than .md).
  matcher: ['/((?!_next/|api/|og/|llms|.*\\.(?!md$)[^/]+$).*)'],
};
