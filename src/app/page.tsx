import Link from 'next/link';
import { wordpress } from '@/lib/wordpress/server';
import { editorialProducts } from '@/lib/editorial-products';
import { planHomePortal, portalKeys, type PortalKey } from '@/lib/home-portal';
import { ArticleCard } from '@/components/article-card';
import { HomeIdentity } from '@/components/home-identity';
import { SectionHeader } from '@/components/section-header';

export const revalidate = 300;

type PortalSection = ReturnType<typeof planHomePortal>['sections'][number];
function HomeSection({section}:{section:PortalSection}){
  if(!section.items.length)return null;
  const {key,spec,id,items}=section;
  const variant = key==='study-report'?'normal':key==='opinion'?'text':key==='news'?'news':'row';
  const grid = key==='study-report'?'reports-grid':key==='opinion'?'opinions-grid':key==='news'?'news-grid':'rail-stack';
  return <section className={`portal-section portal-section--${key}`} aria-labelledby={id}>
    <SectionHeader id={id} title={spec.title} moreHref={spec.href} moreLabel="عرض الكل"/>
    <div className={grid}>
      {items.map(article=><ArticleCard key={article.id} article={article} variant={variant}
        showExcerpt={key==='study-report'||key==='opinion'} preferredCategoryIds={spec.categoryIds}/>)}
    </div>
  </section>;
}

export default async function Home() {
  const entries=await Promise.all(portalKeys.map(async key=>[key,
    (await wordpress.listPosts({categoryIds:editorialProducts[key].categoryIds,perPage:key==='news'?10:6})).items
  ] as const));
  const {spotlight,sections,directory}=planHomePortal(new Map(entries));
  const section=(key:PortalKey)=>sections.find(item=>item.key===key)!;
  return <div className="home-portal">
    <HomeIdentity/>
    <div className="container portal-content">
      {directory.length>0&&<nav className="portal-directory" aria-label="تصفح أقسام ساس">
        {directory.map(({key,spec})=><Link key={key} href={spec.href!}>{spec.title}</Link>)}
      </nav>}
      {spotlight.length>0&&<section className="portal-spotlight" aria-labelledby="home-spotlight">
        <SectionHeader id="home-spotlight" title="مختارات ساس" moreHref="/archive" moreLabel="جميع المواد" accent="gold"/>
        <div className="portal-spotlight-grid">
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
