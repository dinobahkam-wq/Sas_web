import Link from 'next/link';
import { wordpress } from '@/lib/wordpress/server';
import { ArticleCard } from '@/components/article-card';
export const revalidate=300;
export default async function Home(){
  const [research,latest]=await Promise.all([
    wordpress.listPosts({categoryIds:[10,14,15,16],perPage:4}),
    wordpress.listPosts({perPage:12})
  ]);
  const ids=new Set(research.items.map(p=>p.id));
  const recent=latest.items.filter(p=>!ids.has(p.id)).slice(0,9);
  return <>
    <section className="section-block" aria-labelledby="research-title">
      <div className="section-heading"><h1 id="research-title">الدراسات والتحليلات</h1><Link href="/reports">الدراسات والتقارير</Link></div>
      {research.items.length?<div className="hero-grid"><ArticleCard article={research.items[0]} variant="lead"/><div className="hero-stack">{research.items.slice(1).map(a=><ArticleCard key={a.id} article={a} variant="compact"/>)}</div></div>:<p className="notice">لا توجد دراسات أو تحليلات منشورة.</p>}
    </section>
    <section className="section-block" aria-labelledby="latest-title"><div className="section-heading"><h2 id="latest-title">أحدث المواد</h2><Link href="/archive">جميع المواد</Link></div>
    {recent.length?<div className="card-grid">{recent.map(a=><ArticleCard key={a.id} article={a}/>)}</div>:<p className="notice">لا توجد مواد إضافية.</p>}</section>
  </>;
}
