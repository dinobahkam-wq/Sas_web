import Link from 'next/link';
import { wordpress } from '@/lib/wordpress/server';
import type { Article } from '@/lib/wordpress/normalize';
import { formatDate } from '@/lib/format';
import { editorialProducts, summaryForCard } from '@/lib/editorial-products';
import { ArticleCard, primaryCategoryLabel } from '@/components/article-card';
import { SectionHeader } from '@/components/section-header';

export const revalidate = 300;

function takeUnique(items: Article[], seen: Set<number>, limit: number): Article[] {
  const picked: Article[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    picked.push(item);
    if (picked.length >= limit) break;
  }
  return picked;
}

export default async function Home() {
  const studiesSpec = editorialProducts['study-report'];
  const opinionsSpec = editorialProducts.opinion;
  const pressSpec = editorialProducts['international-press'];
  const newsSpec = editorialProducts.news;

  const [studiesPage, readingsPage, opinionsPage, pressPage, newsPage] = await Promise.all([
    wordpress.listPosts({ categoryIds: studiesSpec.categoryIds, perPage: 6 }),
    wordpress.listPosts({ categoryIds: [14, 16], perPage: 6 }),
    wordpress.listPosts({ categoryIds: opinionsSpec.categoryIds, perPage: 6 }),
    wordpress.listPosts({ categoryIds: pressSpec.categoryIds, perPage: 6 }),
    wordpress.listPosts({ categoryIds: newsSpec.categoryIds, perPage: 12 }),
  ]);

  const seen = new Set<number>();

  // 1. Lead study/report in the top editorial panel
  const leadStudy = takeUnique(studiesPage.items, seen, 1)[0] ?? null;

  // 2. Political Analyses & Economic Readings rail (labeled accurately by category)
  const readings = takeUnique(readingsPage.items, seen, 4);

  // 3. Remaining Studies & Reports
  const moreStudies = takeUnique(studiesPage.items, seen, 3);

  // 4. Articles & Opinions
  const opinions = takeUnique(opinionsPage.items, seen, 4);

  // 5. International Press
  const press = takeUnique(pressPage.items, seen, 4);

  // 6. News & Updates (secondary organized band)
  const news = takeUnique(newsPage.items, seen, 8);

  const leadCategory = leadStudy ? primaryCategoryLabel(leadStudy, studiesSpec.categoryIds) : null;
  const leadDate = leadStudy ? formatDate(leadStudy.publishedAt) : '';

  return (
    <>
      {/* 1. Top Knowledge Unit: Lead Study + Political Analyses & Economic Readings */}
      {(leadStudy || readings.length > 0) && (
        <section className={`editorial-top-grid${leadStudy && readings.length > 0 ? '' : ' single-column'}`} aria-labelledby={leadStudy ? "lead-knowledge-heading" : "readings-heading"}>
          {leadStudy && (
            <div className="lead-knowledge-col">
              <SectionHeader
                id="lead-knowledge-heading"
                title="الدراسة الرئيسية"
                subtitle="من الخبر إلى المعرفة — دراسات وأوراق تقدير موقف"
                moreHref="/reports"
                moreLabel="جميع الدراسات"
                accent="gold"
                as="h1"
              />
              <article className={`lead-study-panel${leadStudy.image ? '' : ' no-cover'}`}>
                <div className="lead-study-body">
                  <div className="lead-meta-bar">
                    <span className="kicker-badge">{leadCategory || studiesSpec.title}</span>
                    {leadDate && (
                      <time className="lead-date" dateTime={leadStudy.publishedAt || undefined}>
                        {leadDate}
                      </time>
                    )}
                  </div>
                  <h2 className="lead-study-title">
                    <Link href={leadStudy.path}>{leadStudy.title}</Link>
                  </h2>
                  {leadStudy.excerpt && <p className="lead-study-excerpt">{summaryForCard(leadStudy.excerpt, 220)}</p>}
                  <Link className="lead-study-action" href={leadStudy.path}>
                    قراءة المادة كاملة ←
                  </Link>
                </div>
                {leadStudy.image && (
                  <Link
                    className="lead-study-cover"
                    href={leadStudy.path}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <img
                      src={leadStudy.image.url}
                      alt={leadStudy.image.alt}
                      width={leadStudy.image.width || undefined}
                      height={leadStudy.image.height || undefined}
                      loading="eager"
                      decoding="async"
                    />
                  </Link>
                )}
              </article>
            </div>
          )}

          {readings.length > 0 && (
            <aside className="analysis-rail" aria-labelledby="readings-heading">
              <SectionHeader
                id="readings-heading"
                title="التحليلات والقراءات الاقتصادية"
                subtitle="مختارات من التحليلات السياسية والقراءات الاقتصادية"
                moreHref="/political-analysis"
                moreLabel="التحليلات السياسية"
                as={leadStudy ? "h2" : "h1"}
              />
              <div className="rail-stack">
                {readings.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="row" showExcerpt={false} preferredCategoryIds={[14, 16]} />
                ))}
              </div>
            </aside>
          )}
        </section>
      )}

      {/* 2. Studies & Reports Band */}
      {moreStudies.length > 0 && (
        <section className="section-block section-divided" aria-labelledby="studies-heading">
          <SectionHeader
            id="studies-heading"
            title={studiesSpec.title}
            subtitle={studiesSpec.description}
            moreHref={studiesSpec.href}
            moreLabel="أرشيف الدراسات"
          />
          <div className="reports-grid">
            {moreStudies.map((article) => (
              <ArticleCard key={article.id} article={article} variant="normal" preferredCategoryIds={studiesSpec.categoryIds} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Articles & Opinions + International Press */}
      {(opinions.length > 0 || press.length > 0) && (
        <section className="section-block opinions-press-grid" aria-label="الرأي والصحافة الدولية">
          {opinions.length > 0 && (
            <div>
              <SectionHeader
                id="opinions-heading"
                title={opinionsSpec.title}
                subtitle={opinionsSpec.description}
                moreHref={opinionsSpec.href}
                moreLabel="كل المقالات"
              />
              <div className="opinions-grid">
                {opinions.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="text" preferredCategoryIds={opinionsSpec.categoryIds} />
                ))}
              </div>
            </div>
          )}

          {press.length > 0 && (
            <div className="press-column">
              <SectionHeader
                id="press-heading"
                title={pressSpec.title}
                subtitle={pressSpec.description}
                moreHref={pressSpec.href}
                moreLabel="كل المتابعات"
              />
              <div className="rail-stack">
                {press.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="row" showExcerpt={false} preferredCategoryIds={pressSpec.categoryIds} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. News & Updates (Organized Secondary Space) */}
      {news.length > 0 && (
        <section className="section-block news-band" aria-labelledby="news-heading">
          <SectionHeader
            id="news-heading"
            title={newsSpec.title}
            subtitle={newsSpec.description}
            moreHref={newsSpec.href}
            moreLabel="قسم الأخبار"
          />
          <div className="news-grid">
            {news.map((article) => (
              <ArticleCard key={article.id} article={article} variant="news" showExcerpt={false} preferredCategoryIds={newsSpec.categoryIds} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
