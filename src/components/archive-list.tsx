import { NavigationLink as Link } from '@/components/navigation-link';
import { ArticleCard } from './article-card';
import { EditorialIndex } from './editorial-index';
import { editorialExperienceEnabled,indexMode } from '@/lib/editorial-experience';
import type { ArticlePage } from '@/lib/wordpress/client';
import { pageHref,paginationWindow } from '@/lib/content-pages';

import { formatNumber } from '@/lib/format';
export function ArchiveList({result,path,filters={},preferredCategoryIds=[],textOnly=false}:{result:ArticlePage;path:string;filters?:Record<string,string|undefined>;preferredCategoryIds?:readonly number[];textOnly?:boolean}){
  const url=(page:number)=>pageHref(path,page,filters);
  const previous=result.page>1;
  const next=result.totalPages!==null?result.page<result.totalPages:result.items.length===result.perPage;
  const pages=result.totalPages!==null?paginationWindow(result.page,result.totalPages):[];
  return <>
    {result.total!==null&&<div className="archive-result-meta"><span>{formatNumber(result.total)} مادة</span>{result.totalPages!==null&&result.totalPages>0&&<span>صفحة {formatNumber(result.page)} من {formatNumber(result.totalPages)}</span>}</div>}
    {result.items.length?(editorialExperienceEnabled()?<EditorialIndex items={result.items} mode={indexMode(path,preferredCategoryIds,textOnly)} page={result.page} preferredCategoryIds={preferredCategoryIds}/>:<div className={'card-grid inner-card-grid'+(textOnly?' opinion-archive':path==='/news'?' news-archive':'')}>{result.items.map(article=><ArticleCard key={article.id} article={article} variant={textOnly?'opinion':path==='/news'?'news-row':'normal'} headingLevel="h2" showExcerpt={path!=='/news'} preferredCategoryIds={preferredCategoryIds}/>)}</div>):<div className="notice empty-content"><p>لا توجد مواد منشورة مطابقة في هذا القسم حتى الآن.</p><Link href="/archive">تصفح الأرشيف العام</Link></div>}
    {(previous||next)&&<nav className="pagination archive-pagination" aria-label="صفحات النتائج">
      {previous&&<Link href={url(result.page-1)} rel="prev">السابق</Link>}
      {pages.length>0?<div className="page-numbers">{pages.map((page,index)=>page==='gap'?<span key={'gap-'+index} aria-hidden="true">…</span>:page===result.page?<span className="page-current" aria-current="page" key={page}>{formatNumber(page)}</span>:<Link key={page} href={url(page)} aria-label={'صفحة '+formatNumber(page)}>{formatNumber(page)}</Link>)}</div>:<span className="meta">صفحة {formatNumber(result.page)}</span>}
      {next&&<Link href={url(result.page+1)} rel="next">التالي</Link>}
    </nav>}
  </>;
}
