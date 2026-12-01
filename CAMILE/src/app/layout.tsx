import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Camille – Saint Roman AI Concierge',
  description: 'Your personal shopping assistant from Saint Roman. Find your perfect fit, explore products, track orders and get support.',
  keywords: ['Saint Roman', 'Camille', 'AI concierge', 'innerwear', 'bra fitting', 'shopping assistant'],
  robots: 'noindex, nofollow',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#7D5A32',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-ivory-50 font-body antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
