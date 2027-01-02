import { NavigationLink as Link } from '@/components/navigation-link';
import { isIndexable } from '@/lib/format';
import { editorialExperienceEnabled } from '@/lib/editorial-experience';

export function SiteFooter() {
  const origin = process.env.WP_PUBLIC_ORIGIN || 'https://www.sas-media.net';

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" aria-label="ساس للإعلام والدراسات">
              <img
                src="/brand/sas-logo.png"
                alt="ساس للإعلام والدراسات"
                width={1283}
                height={617}
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p className="footer-desc">
              منصة ساس للإعلام والدراسات — «من الخبر إلى المعرفة». منصة إعلامية وبحثية مستقلة
              تقدّم الدراسات والتقارير والتحليلات السياسية والاقتصادية والمتابعات الإخبارية الموثقة.
            </p>
            <Link className="footer-about" href="/about">عن ساس</Link>
          </div>

          <div className="footer-col">
            <h3>الإنتاج المعرفي</h3>
            <ul className="footer-links">
              <li>
                <Link href="/reports">الدراسات والتقارير</Link>
              </li>
              <li>
                <Link href="/political-analysis">التحليلات السياسية</Link>
              </li>
              <li>
                <Link href="/economical-readings">قراءات اقتصادية</Link>
              </li>
              <li>
                <Link href="/articles-opinions">المقالات والرأي</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>المتابعة والأرشيف</h3>
            <ul className="footer-links">
              <li>
                <Link href="/international-press">الصحافة الدولية</Link>
              </li>
              <li>
                <Link href="/news">الأخبار والمستجدات</Link>
              </li>
              <li>
                <Link href="/media">الوسائط والبرامج</Link>
              </li>
              {editorialExperienceEnabled()&&<li><Link href="/infographic">المعرفة البصرية</Link></li>}
              <li>
                <Link href="/archive">الأرشيف العام</Link>
              </li>
              <li>
                <Link href="/search">البحث في المنصة</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>ساس للإعلام والدراسات — من الخبر إلى المعرفة</span>
          {!isIndexable() && (
            <a href={origin} rel="noopener noreferrer">
              الموقع الحالي (sas-media.net)
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
