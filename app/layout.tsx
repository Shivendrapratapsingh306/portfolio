import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { site } from '@/content/site';
import './globals.css';

const serif = localFont({ src: '../public/fonts/instrument-serif-latin-400-normal.woff2', variable: '--font-serif', display: 'swap' });
const grotesk = localFont({ src: '../public/fonts/inter-tight-latin-wght-normal.woff2', variable: '--font-grotesk', weight: '100 900', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role.toLowerCase()}`, template: `%s, ${site.name}` },
  description: `${site.line} ${site.intro}`,
  openGraph: { title: site.name, description: site.line, type: 'website', images: [{ url: '/preview.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { themeColor: '#0b0b0c', colorScheme: 'dark' };

const person = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: site.role, email: `mailto:${site.email}`, url: site.url, sameAs: [site.github, site.linkedin, site.behance].filter(Boolean), affiliation: { '@type': 'CollegeOrUniversity', name: 'GLA University' } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${grotesk.variable}`}>
      <body>
        <noscript><style>{'.rise,.word>span{opacity:1!important;transform:none!important;filter:none!important}.preloader{display:none!important}.flight{height:auto!important}.flight-pin{position:static!important;height:auto!important}.flight-title,.flight-card,.flight-info{position:static!important;visibility:visible!important;opacity:1!important;transform:none!important}.flight-small{display:none!important}'}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {children}
        <div className="film" aria-hidden="true" />
      </body>
    </html>
  );
}
