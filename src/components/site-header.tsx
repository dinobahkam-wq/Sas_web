'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';
import { sasFacebookUrl } from '@/lib/editorial-identity';

const headerLinks: {href:string;label:string;icon:EditorialIconName}[] = [
  { href: '/', icon: 'home', label: 'الرئيسية' },
  { href: '/reports', icon: 'research', label: 'الدراسات والتقارير' },
  { href: '/political-analysis', icon: 'politics', label: 'التحليلات' },
  { href: '/economical-readings', icon: 'economy', label: 'قراءات اقتصادية' },
  { href: '/articles-opinions', icon: 'opinion', label: 'المقالات والرأي' },
  { href: '/international-press', icon: 'globe', label: 'الصحافة الدولية' },
  { href: '/news', icon: 'news', label: 'الأخبار' },
  { href: '/archive', icon: 'archive', label: 'الأرشيف' },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container masthead">
        <Link className="brand-lockup" href="/" aria-label="ساس للإعلام والدراسات، الصفحة الرئيسية">
          <img
            className="brand-logo"
            src="/brand/sas-logo.png"
            alt="شعار ساس للإعلام والدراسات"
            width={1283}
            height={617}
            decoding="async"
          />
          <span className="brand-motto">
            <span className="brand-name">ساس للإعلام والدراسات</span>
            <span className="brand-tagline">من الخبر إلى المعرفة</span>
          </span>
        </Link>

        <div className="header-actions">
          <form className="search-form desktop-search" action="/search" role="search">
            <label className="sr-only" htmlFor="site-search">
              البحث في ساس
            </label>
            <input
              id="site-search"
              name="q"
              type="search"
              placeholder="ابحث في الدراسات والمقالات..."
              maxLength={160}
              required
            />
            <button type="submit"><EditorialIcon name="search"/>بحث</button>
          </form>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <EditorialIcon name={menuOpen?'close':'menu-search'}/>
            {menuOpen ? 'إغلاق' : 'القائمة والبحث'}
          </button>
          <a className="header-social" href={sasFacebookUrl} target="_blank" rel="noopener noreferrer" aria-label="منصة ساس على فيسبوك (يفتح في نافذة جديدة)">
            <EditorialIcon name="facebook"/>
          </a>
        </div>
      </div>

      <nav className="nav-bar" aria-label="القائمة الرئيسية">
        <div className="container nav-list">
          {headerLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
              >
                <EditorialIcon name={item.icon}/><span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div id="mobile-nav-drawer" className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
        <div className="container">
          <form className="search-form" action="/search" role="search">
            <label className="sr-only" htmlFor="mobile-site-search">
              البحث في ساس
            </label>
            <input
              id="mobile-site-search"
              name="q"
              type="search"
              placeholder="ابحث في ساس..."
              maxLength={160}
              required
              style={{ flex: 1 }}
            />
            <button type="submit"><EditorialIcon name="search"/>بحث</button>
          </form>

          <nav aria-label="قائمة الهاتف" className="mobile-nav-links">
            {headerLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <EditorialIcon name={item.icon}/><span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
