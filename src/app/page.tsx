import { wordpress } from '@/lib/wordpress/server';
import { editorialProducts } from '@/lib/editorial-products';
import { productIcons } from '@/lib/editorial-identity';
import { planHomePortal, type PortalKey } from '@/lib/home-portal';
import { loadHomePortal } from '@/lib/home-source';
import { formatDate } from '@/lib/format';
import { ArticleCard } from '@/components/article-card';
import { HomeIdentity } from '@/components/home-identity';
import { SectionHeader } from '@/components/section-header';
import { JournalDesk } from '@/components/journal-desk';

export const revalidate = 300;

type PortalSection = ReturnType<typeof planHomePortal>['sections'][number];
function HomeSection({section}:{section:PortalSection}){
  if(!section.items.length)return null;
  const {key,spec,id,items}=section;
  const variant = key==='opinion'?'opinion':key==='news'?'news-row':key==='political-analysis'?'analysis':'row';
  const grid = key==='opinion'?'opinions-grid':key==='news'?'news-grid editorial-news-list':'rail-stack';
  return <section className={`portal-section portal-section--${key}`} aria-labelledby={id}>
    <SectionHeader icon={productIcons[key]} id={id} title={spec.title} artwork={key}/>
    {key==='study-report' ? <div className={`report-editorial-layout${items.length===1?' single-report':''}`}>
      <ArticleCard article={items[0]} variant="lead" preferredCategoryIds={spec.categoryIds}/>
      {items.length>1&&<div className="report-secondary-list">
        {items.slice(1).map(article=><ArticleCard key={article.id} article={article} variant="row"
          showExcerpt={false} preferredCategoryIds={spec.categoryIds}/>)}
      </div>}
    </div> : <div className={grid}>
      {items.map(article=><ArticleCard key={article.id} article={article} variant={variant}
        showExcerpt={key==='opinion'||key==='political-analysis'} preferredCategoryIds={spec.categoryIds}/>)}
    </div>}
  </section>;
}

export default async function Home() {
  const preview = process.env.NODE_ENV === 'development' && process.env.SAS_WEB_PREVIEW === '1'
    ? (await import('@/lib/wordpress/journal-preview')).getJournalPreview() : null;
  const {plan,failed}=preview ? {plan:preview.plan,failed:[] as PortalKey[]} : await loadHomePortal(wordpress.listPosts);
  // Never expose upstream bodies or user credentials. This is explicit status,
  // not a silent substitution of unavailable sections with mock content.
  if(failed.length)console.warn('SAS homepage unavailable products:',failed.join(','));
  const notice=preview ? <p className="home-data-notice" role="status">معاينة تصميم محلية — محتوى محفوظ في {formatDate(preview.capturedAt)}، وليس بثًا حيًا.</p>
    : failed.length ? <p className="home-data-notice" role="status">تعذر تحديث بعض الأقسام ({failed.map(key=>editorialProducts[key].title).join('، ')}). تظهر المواد المتاحة. <a href="/">إعادة المحاولة</a></p> : null;
  if (process.env.SAS_WEB_DESIGN !== 'legacy') {
    return <div className="sas-journal"><HomeIdentity/>{notice}<JournalDesk plan={plan}/></div>;
  }
  const {spotlight,sections}=plan;
  const section=(key:PortalKey)=>sections.find(item=>item.key===key)!;
  return <div className="home-portal">
    <HomeIdentity/>
    <div className="container portal-content">
      {notice}
      {spotlight.length>0&&<section className="portal-spotlight" aria-labelledby="home-spotlight">
        <SectionHeader icon="spotlight" id="home-spotlight" title="مختارات ساس" accent="gold" artwork="spotlight"/>
        <div className="portal-spotlight-grid" role="region" aria-labelledby="home-spotlight" tabIndex={0}>
          {spotlight.map(({key,article})=><ArticleCard key={article.id} article={article} variant="row"
            showExcerpt={false} preferredCategoryIds={editorialProducts[key].categoryIds}/>)}
        </div>
      </section>}
      <HomeSection section={section('study-report')}/>
      <div className="portal-pair">
        <HomeSection section={section('political-analysis')}/>
        <HomeSection section={section('economic-reading')}/>
      </div>
      <div className="portal-pair">
        <HomeSection section={section('opinion')}/>
        <HomeSection section={section('international-press')}/>
      </div>
      <HomeSection section={section('news')}/>
    </div>
  </div>;
}
