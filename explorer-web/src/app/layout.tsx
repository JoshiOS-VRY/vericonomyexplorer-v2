import type { Metadata } from 'next';
import { Fraunces, IBM_Plex_Mono, Schibsted_Grotesk } from 'next/font/google';
import { headers } from 'next/headers';
import { AppShell } from '@/components/layout/AppShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { getUiThemeDefault } from '@/lib/env';
import { rootMetadata } from '@/lib/seo/metadata';
import { organizationJsonLd } from '@/lib/seo/jsonld';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-fraunces',
});

const grotesk = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-grotesk',
});

const plex = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-plex',
});

export const metadata: Metadata = rootMetadata;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const defaultTheme = getUiThemeDefault();
  const pathname = (await headers()).get('x-pathname') ?? '/';

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-ui-theme={defaultTheme}
      className={`${fraunces.variable} ${grotesk.variable} ${plex.variable}`}
    >
      <head>
        {/* Blocking theme boot avoids flash; native script avoids next/script webpack issues */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-boot.js" />
      </head>
      <body className={`${grotesk.className} min-h-full bg-bg text-fg antialiased`}>
        <JsonLd data={organizationJsonLd()} />
        <AppShell pathname={pathname} initialVrmSummary={null} initialVrcSummary={null}>
          {children}
        </AppShell>
        <script src="/explorer-ui.js" defer />
      </body>
    </html>
  );
}
