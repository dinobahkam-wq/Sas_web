import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { isIndexable } from '@/lib/format';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import './globals.css';

const notoSansArabic = localFont({
  src: [
    { path: './fonts/NotoSansArabic-Regular.woff', weight: '400', style: 'normal' },
    { path: './fonts/NotoSansArabic-Bold.woff', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-sas-sans',
});

export const metadata: Metadata = {
  title: { default: 'ساس | الإعلام والدراسات', template: '%s | ساس' },
  description: 'منصة ساس للإعلام والدراسات — من الخبر إلى المعرفة',
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  robots: { index: isIndexable(), follow: isIndexable() },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={notoSansArabic.variable}>
      {process.env.NODE_ENV === 'development' && !isIndexable() && (
        <head><link rel="stylesheet" href="/api/preview-fonts/styles.css" /></head>
      )}
      <body>
        <a className="skip" href="#main">
          انتقل إلى المحتوى
        </a>
        <SiteHeader />
        <main className="container main" id="main">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
