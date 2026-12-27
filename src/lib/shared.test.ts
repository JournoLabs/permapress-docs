import { existsSync } from 'node:fs';
import { expect, test } from 'bun:test';
import { absoluteDocsUrl, absoluteLinks, canonicalDocsUrl, inAppHref, sectionEntrySlugs } from './shared';

test('absolute URLs', () => {
  expect(canonicalDocsUrl).toBe('https://permapress.xyz/docs');
  expect(absoluteDocsUrl('/')).toBe('https://permapress.xyz/docs');
  expect(absoluteDocsUrl('/start/what-is-permapress')).toBe(
    'https://permapress.xyz/docs/start/what-is-permapress',
  );
});

test('each section has an entry page on disk', () => {
  for (const slug of Object.values(sectionEntrySlugs)) {
    expect(existsSync(`content/docs/${slug.join('/')}.mdx`)).toBe(true);
  }
});

test('a /docs link loses the base path Next.js adds back', () => {
  expect(inAppHref('/docs/start/a#b')).toBe('/start/a#b');
  expect(inAppHref('/docs')).toBe('/');
  expect(inAppHref('/docsx')).toBe('/docsx');
  expect(inAppHref('https://example.com/docs/a')).toBe('https://example.com/docs/a');
  expect(inAppHref('#b')).toBe('#b');
});

test('Markdown versions of a page link to the canonical site', () => {
  expect(absoluteLinks('See [a](/docs/start/a#b) and [c](https://example.com/docs/c).')).toBe(
    'See [a](https://permapress.xyz/docs/start/a#b) and [c](https://example.com/docs/c).',
  );
});
