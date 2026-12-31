import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { isIndexable } from '@/lib/format';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import './globals.css';
import './motion.css';
import './section-artwork.css';
import './journal.css';
import './editorial-experience.css';
import './interaction-polish.css';
import './atlas-header.css';
import { editorialExperienceEnabled,polishedExperienceEnabled } from '@/lib/editorial-experience';

// The original brand font binaries are bundled with the application.
const tajaribTaweel = localFont({
  src: [
    { path: './fonts/tajarib-taweel/tajarib-taweel-light.otf', weight: '300', style: 'normal' },
    { path: './fonts/tajarib-taweel/tajarib-taweel-regular.otf', weight: '400', style: 'normal' },
    { path: './fonts/tajarib-taweel/tajarib-taweel-medium.otf', weight: '500', style: 'normal' },
    { path: './fonts/tajarib-taweel/tajarib-taweel-bold.otf', weight: '700', style: 'normal' },
    { path: './fonts/tajarib-taweel/tajarib-taweel-black.otf', weight: '900', style: 'normal' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
  variable: '--font-sas-display',
});

const thmanyahSans = localFont({
  src: [
    { path: './fonts/thmanyah-sans/thmanyah-sans-light.otf', weight: '300', style: 'normal' },
    { path: './fonts/thmanyah-sans/thmanyah-sans-regular.otf', weight: '400', style: 'normal' },
    { path: './fonts/thmanyah-sans/thmanyah-sans-medium.otf', weight: '500', style: 'normal' },
    { path: './fonts/thmanyah-sans/thmanyah-sans-bold.otf', weight: '700', style: 'normal' },
    { path: './fonts/thmanyah-sans/thmanyah-sans-black.otf', weight: '900', style: 'normal' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
  variable: '--font-sas-reading',
});

const notoSansArabic = localFont({
  src: [
    { path: './fonts/NotoSansArabic-Regular.woff', weight: '400', style: 'normal' },
    { path: './fonts/NotoSansArabic-Bold.woff', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
  variable: '--font-sas-noto',
});

export const metadata: Metadata = {
  title: { default: 'ساس | الإعلام والدراسات', template: '%s | ساس' },
  description: 'منصة ساس للإعلام والدراسات — من الخبر إلى المعرفة',
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  robots: { index: isIndexable(), follow: isIndexable() },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={[tajaribTaweel.variable, thmanyahSans.variable, notoSansArabic.variable].join(' ')}>
      <body className={process.env.SAS_WEB_DESIGN === 'legacy' ? undefined : editorialExperienceEnabled() ? ('sas-journal-theme sas-experience-theme'+(polishedExperienceEnabled()?' sas-interaction-polish':'')) : 'sas-journal-theme'}>
        <a className="skip" href="#main">
          انتقل إلى المحتوى
        </a>
        <SiteHeader experience={editorialExperienceEnabled()} />
        <main className="container main" id="main">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
