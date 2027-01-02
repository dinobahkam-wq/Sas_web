import type { Metadata } from 'next';
import { NavigationLink as Link } from '@/components/navigation-link';
import { notFound } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { safePage, westernDigits } from '@/lib/format';
import { categoryFilter } from '@/lib/content-pages';
import { ArchiveList } from '@/components/archive-list';
import { PageHeading } from '@/components/page-heading';

export const metadata:Metadata={title:'البحث',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
type SearchParams={q?:string|string[];page?:string|string[];category?:string|string[]};

export default async function SearchPage({searchParams}:{searchParams:Promise<SearchParams>}){
  const params=await searchParams,query=typeof params.q==='string'?params.q.trim():'';
  const cats=(await wordpress.listCategories()).filter(c=>c.count>0);
  const categoryId=categoryFilter(params.category,cats);
  const validQuery=query.length>0&&query.length<=160;
  const result=validQuery?await wordpress.listPosts({search:query,categoryIds:categoryId?[categoryId]:undefined,page:safePage(params.page),perPage:12}).catch(error=>{
    if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
  }):null;
  return <div className="inner-page">
    <PageHeading icon="search" title="البحث في ساس"/>
    <form className="archive-search-form" action="/search" role="search">
      <div className="search-input-group">
        <label htmlFor="archive-query">عبارة البحث</label>
        <input id="archive-query" name="q" type="search" defaultValue={query.slice(0,160)} required maxLength={160} placeholder="ابحث في الدراسات، التحليلات والأخبار"/>
      </div>
      <div className="search-filter-group">
        <label htmlFor="archive-category">التصنيف</label>
        <select name="category" id="archive-category" defaultValue={categoryId?String(categoryId):''}>
          <option value="">جميع التصنيفات</option>
          {cats.map(category=><option value={category.id} key={category.id}>{westernDigits(category.name)}</option>)}
        </select>
      </div>
      <button className="button" type="submit">بحث</button>
    </form>
    {result?<section aria-label="نتائج البحث"><h2 className="search-results-title">نتائج البحث عن «{westernDigits(query)}»</h2>
      <ArchiveList result={result} path="/search" filters={{q:query,category:categoryId?String(categoryId):undefined}} preferredCategoryIds={categoryId?[categoryId]:[]}/></section>:
      <div className="notice empty-content"><p>{query.length>160?'عبارة البحث أطول من الحد المسموح (160 حرفًا).':'أدخل عبارة البحث واختر التصنيف إن أردت.'}</p><Link href="/archive">أو تصفح الأرشيف</Link></div>}
  </div>;
}
