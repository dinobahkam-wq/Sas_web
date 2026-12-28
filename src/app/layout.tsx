import type { Metadata } from 'next';
import Link from 'next/link';
import { nav } from '@/lib/sections';
import { isIndexable } from '@/lib/format';
import './globals.css';

export const metadata: Metadata = {
  title: {default:'ساس | الإعلام والدراسات',template:'%s | ساس'},
  description:'منصة ساس للإعلام والدراسات',
  metadataBase:new URL(process.env.SITE_URL||'http://localhost:3000'),
  robots:{index:isIndexable(),follow:isIndexable()}
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="ar" dir="rtl"><body>
    <a className="skip" href="#main">انتقل إلى المحتوى</a>
    <header className="site-header">
      <div className="container masthead">
        <Link className="brand" href="/" aria-label="ساس، الصفحة الرئيسية"><span>ساس</span><small>للإعلام والدراسات</small></Link>
        <form className="search-form" action="/search" role="search">
          <label className="sr-only" htmlFor="site-search">البحث في ساس</label>
          <input id="site-search" name="q" type="search" placeholder="ابحث في ساس" maxLength={160} required/>
          <button type="submit">بحث</button>
        </form>
      </div>
      <nav className="container nav" aria-label="القائمة الرئيسية">
        <Link href="/">الرئيسية</Link>
        {nav.map(section=><Link key={section.slug} href={'/'+section.slug}>{section.title}</Link>)}
        <Link href="/archive">الأرشيف</Link>
      </nav>
    </header>
    <main className="container main" id="main">{children}</main>
    <footer className="container footer"><Link href="/">ساس للإعلام والدراسات</Link>{!isIndexable()&&<a href={process.env.WP_PUBLIC_ORIGIN||'https://www.sas-media.net'}>الموقع الحالي</a>}</footer>
  </body></html>;
}
