import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { appName, assetPath, canonicalDocsUrl } from '@/lib/shared';
import './global.css';

const geist = localFont({
  src: '../assets/fonts/Geist-Variable.woff2',
  variable: '--font-geist',
  weight: '100 900',
});

export const metadata: Metadata = {
  metadataBase: new URL(canonicalDocsUrl),
  title: {
    default: `${appName} docs`,
    template: `%s | ${appName} docs`,
  },
  description: 'How PermaPress is built, how to contribute to it, and how to run the Reader.',
  manifest: assetPath('/site.webmanifest'),
  icons: {
    icon: [
      { url: assetPath('/favicon.ico') },
      { url: assetPath('/favicon-16x16.png'), sizes: '16x16', type: 'image/png' },
      { url: assetPath('/favicon-32x32.png'), sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: assetPath('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png' }],
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider search={{ options: { api: assetPath('/api/search') } }}>{children}</RootProvider>
      </body>
    </html>
  );
}
