'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NavigationLink as Link } from '@/components/navigation-link';
import { usePathname } from 'next/navigation';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';
import { sasFacebookUrl } from '@/lib/editorial-identity';
import { useSasMotion } from './sas-motion';
import { useReadingProgress } from '@/lib/reading-progress-client';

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

export function SiteHeader({experience=false}:{experience?:boolean} = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  useSasMotion(pathname);
  useReadingProgress(pathname);
  const searchInput = useRef<HTMLInputElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const openedFrom = useRef<'menu'|'search'>('menu');

  const desktopNav = useRef<HTMLDivElement>(null);
  // Adapt the old SAS pill indicator's geometry only, not its failed header
  // layout. Physical left coordinates also work inside the existing RTL scroller.
  useLayoutEffect(() => {
    const nav = desktopNav.current;
    if (!nav) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active || !nav.clientWidth || !active.offsetWidth) {
        delete nav.dataset.indicatorReady;
        return;
      }
      nav.style.setProperty('--sas-nav-x', active.offsetLeft + 'px');
      nav.style.setProperty('--sas-nav-y', (active.offsetTop + active.offsetHeight - 2) + 'px');
      nav.style.setProperty('--sas-nav-width', active.offsetWidth + 'px');
      nav.dataset.indicatorReady = 'true';
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(nav);
    nav.querySelectorAll('a').forEach(link => observer?.observe(link));
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [pathname]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 861px)');
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);


  function openSearch() {
    openedFrom.current='search';
    // Reveal and focus in the same user gesture, including touch keyboards.
    if(!menuOpen)flushSync(()=>setMenuOpen(true));
    searchInput.current?.focus();
  }
  function closeDrawer(restoreFocus=false) {
    if(restoreFocus)(openedFrom.current==='search'?searchButton:menuButton).current?.focus();
    setMenuOpen(false);
  }

  return (
    <header className="site-header" onKeyDown={event=>{
      if(event.key==='Escape'&&menuOpen){event.preventDefault();closeDrawer(true);}
    }}>
      <div className="container masthead">
        <Link className="brand-lockup" href="/" onClick={() => closeDrawer()} aria-label="ساس للإعلام والدراسات، الصفحة الرئيسية">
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
            ref={menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => {
              if(menuOpen)closeDrawer();
              else {openedFrom.current='menu';setMenuOpen(true);}
            }}
          >
            <EditorialIcon name={menuOpen?'close':'menu'}/>
            {menuOpen ? 'إغلاق' : 'القائمة'}
          </button>
          <button type="button" className="mobile-search-btn" ref={searchButton}
            aria-label="البحث في ساس" aria-expanded={menuOpen} aria-controls="mobile-nav-drawer"
            onClick={openSearch}>
            <EditorialIcon name="search"/>
          </button>
          <a className="header-social" href={sasFacebookUrl} target="_blank" rel="noopener noreferrer" aria-label="منصة ساس على فيسبوك (يفتح في نافذة جديدة)">
            <EditorialIcon name="facebook"/>
          </a>
        </div>
      </div>

      <nav className="nav-bar" aria-label="القائمة الرئيسية">
        <div ref={desktopNav} className="container nav-list">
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

      <div id="mobile-nav-drawer" className={`mobile-drawer${menuOpen ? ' open' : ''}`}
        inert={!menuOpen} aria-hidden={!menuOpen}>
        <div className="mobile-drawer-panel"><div className="container">
          <form className="search-form" action="/search" role="search">
            <label className="sr-only" htmlFor="mobile-site-search">
              البحث في ساس
            </label>
            <input
              id="mobile-site-search"
              ref={searchInput}
              name="q"
              type="search"
              placeholder="ابحث في ساس..."
              maxLength={160}
              required
              className="mobile-search-input"
            />
            <button type="submit"><EditorialIcon name="search"/>بحث</button>
          </form>

          <nav aria-label="قائمة الهاتف" className="mobile-nav-links">
            {(experience ? [...headerLinks, {href:"/media",label:"الوسائط والبرامج",icon:"media" as const}, {href:"/infographic",label:"المعرفة البصرية",icon:"research" as const}] : headerLinks).map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => closeDrawer()}
                >
                  <EditorialIcon name={item.icon}/><span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div></div>
      </div>
    </header>
  );
}
