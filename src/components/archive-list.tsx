import Link from 'next/link';
import { ArticleCard } from './article-card';
import type { ArticlePage } from '@/lib/wordpress/client';
export function ArchiveList({result,path,query}:{result:ArticlePage;path:string;query?:string}){
  const url=(page:number)=>{const params=new URLSearchParams();if(query)params.set('q',query);if(page>1)params.set('page',String(page));return path+(params.size?'?'+params.toString():'');};
  return <>
    {result.total!==null&&<p className="meta" style={{marginBottom:22}}>{result.total.toLocaleString('ar-YE')} مادة</p>}
    {result.items.length?<div className="card-grid">{result.items.map(article=><ArticleCard key={article.id} article={article}/>)}</div>:<p className="notice">لا توجد مواد مطابقة.</p>}
    {(result.page>1||(result.totalPages!==null?result.page<result.totalPages:result.items.length===result.perPage))&&
      <nav className="pagination" aria-label="صفحات النتائج">
        {result.page>1&&<Link href={url(result.page-1)}>السابق</Link>}
        <span className="meta">صفحة {result.page.toLocaleString('ar-YE')}{result.totalPages!==null&&result.totalPages>0?' من '+result.totalPages.toLocaleString('ar-YE'):''}</span>
        {(result.totalPages!==null?result.page<result.totalPages:result.items.length===result.perPage)&&<Link href={url(result.page+1)}>التالي</Link>}
      </nav>}
  </>;
}
