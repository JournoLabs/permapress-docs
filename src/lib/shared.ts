export const appName = 'PermaPress';

/** Must match `basePath` in next.config.mjs. */
export const basePath = '/docs';

export const canonicalDocsUrl = 'https://permapress.xyz/docs';

export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';

export const showGitHubLinks = true;

export const gitConfig = {
  user: 'JournoLabs',
  repo: 'permapress-docs',
  branch: 'main',
};

/** The page each section's tab opens. */
export const sectionEntrySlugs = {
  start: ['start', 'what-is-permapress'],
  contribute: ['contribute', 'run-the-app'],
  reader: ['reader', 'run-it-locally'],
  'self-host': ['self-host', 'status'],
  reference: ['reference', 'app-settings'],
} as const;

export type SectionKey = keyof typeof sectionEntrySlugs;

/** The page `/docs` redirects to, relative to basePath. */
export const entryDocsPath = `/${sectionEntrySlugs.start.join('/')}` as const;

export function isSectionKey(value: string): value is SectionKey {
  return Object.hasOwn(sectionEntrySlugs, value);
}

export function sectionDocsPath(section: SectionKey): string {
  return `/${sectionEntrySlugs[section].join('/')}`;
}

/** `/docs` and a bare section name stand for that section's entry page. */
export function resolvePageSlug(slug: string[] = []): string[] {
  if (!slug.length) return [...sectionEntrySlugs.start];
  if (slug.length === 1 && isSectionKey(slug[0])) return [...sectionEntrySlugs[slug[0]]];
  return slug;
}

/**
 * URL for a file in `public/`. Next.js prefixes basePath on `<Link>` and static image imports,
 * but not on plain string paths such as metadata icons.
 */
export function assetPath(path: string): string {
  return `${basePath}${path}`;
}

/**
 * Pages link to each other as `/docs/...`, which works on GitHub's side of a review and is what the
 * link checker reads. Next.js adds basePath to every `<Link>`, so remove it first.
 */
export function inAppHref(href: string): string {
  if (href === basePath) return '/';
  return href.startsWith(`${basePath}/`) ? href.slice(basePath.length) : href;
}

/**
 * Absolute URL for an in-app path. Text responses (llms.txt, page Markdown) get no basePath from
 * Next.js, so their links need the full URL.
 */
export function absoluteDocsUrl(path: string): string {
  return path === '/' ? canonicalDocsUrl : `${canonicalDocsUrl}${path}`;
}

/** Page Markdown with its `/docs/...` links made absolute, for readers outside the site. */
export function absoluteLinks(markdown: string): string {
  return markdown.replaceAll('](/docs/', `](${canonicalDocsUrl}/`);
}
