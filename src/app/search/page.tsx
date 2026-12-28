import type { Metadata } from 'next';
import { wordpress } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { safePage } from '@/lib/format';
import { ArchiveList } from '@/components/archive-list';
import { notFound } from 'next/navigation';
export const metadata:Metadata={title:'البحث',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string|string[];page?:string|string[]}>}){
  const params=await searchParams,query=typeof params.q==='string'?params.q.trim():'';
  if(!query||query.length>160)return <><h1 className="page-title">البحث</h1><p className="notice">أدخل عبارة بحث من حرف واحد إلى 160 حرفًا.</p></>;
  const result=await wordpress.listPosts({search:query,page:safePage(params.page),perPage:12}).catch(error=>{
    if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
  });
  return <><h1 className="page-title">نتائج البحث: {query}</h1><ArchiveList result={result} path="/search" query={query}/></>;
}
