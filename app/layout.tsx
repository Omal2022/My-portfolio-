import './globals.css';
import type { Metadata } from 'next';
import { Archivo, Spline_Sans_Mono } from 'next/font/google';
import { SpaceBackground } from '@/components/space-background';
import { SiteHeader } from '@/components/site-header';
import { VisitTrace } from '@/components/visit-trace';
import { ThemeProvider } from '@/components/theme-provider';
import { site } from '@/lib/site';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-archivo',
});
const splineMono = Spline_Sans_Mono({ subsets: ['latin'], variable: '--font-spline-mono' });

const title = 'Chika Egulemu, full stack software engineer';
const description =
  'Full stack software engineer from Nigeria. APIs, databases and web apps with Node.js, TypeScript, NestJS, PostgreSQL and React.';

// The host fills this in at build time, so shared links can find the preview image.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (host ? `https://${host}` : (process.env.URL ?? 'http://localhost:3000'));

const shareImage = { url: '/og.png', width: 1200, height: 630, alt: title };

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.role,
  sameAs: [site.github, site.linkedin, site.twitter],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { title, description, type: 'website', images: [shareImage] },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${splineMono.variable}`}
      suppressHydrationWarning
    >
      <body id="top">
        {/* Runs before the first paint, so the plain heading never flashes ahead of the animation */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "matchMedia('(prefers-reduced-motion: reduce)').matches||(document.documentElement.dataset.intro='on')",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only z-50 bg-background px-4 py-3 text-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <SpaceBackground />
          <SiteHeader />
          <div className="page-grid overflow-x-clip">
            <main id="main" className="frame min-w-0">
              {children}
            </main>
            <VisitTrace />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
