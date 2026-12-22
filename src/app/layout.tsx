import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://codevault.nispax.in';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'CodeVault — Source code, organized',
  description: 'A secure cloud library for your team’s source code projects.',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'CodeVault',
    title: 'CodeVault — Your work deserves a vault.',
    description: 'A private home for your source code, project files and every important version.',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'CodeVault private developer login page with a 3D globe and Google sign-in.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeVault — Your work deserves a vault.',
    description: 'A private home for your source code, project files and every important version.',
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
