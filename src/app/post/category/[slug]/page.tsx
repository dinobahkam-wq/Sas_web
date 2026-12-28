import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { canonical,safePage } from '@/lib/format';
import { ArchiveList } from '@/components/archive-list';
type Props={params:Promise<{slug:string}>;searchParams:Promise<{page?:string|string[]}>};
const category=cache(async (slug:string)=>{
  const cats=await wordpress.listCategories();
  const item=cats.find(c=>c.slug===slug||(slug==='local-sport'&&c.id===7));
  if(!item)notFound();return item;
});
const path=(slug:string)=>'/post/category/'+encodeURIComponent(slug);
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const {slug}=await params, item=await category(slug),page=safePage((await searchParams).page);
  return {title:item.name,alternates:{canonical:canonical(path(item.slug)+(page>1?'?page='+page:''))}};
}
export default async function CategoryPage({params,searchParams}:Props){
  const item=await category((await params).slug),page=safePage((await searchParams).page);
  const result=await wordpress.listPosts({categoryIds:[item.id],page,perPage:12}).catch(error=>{
    if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
  });
  return <><h1 className="page-title">{item.name}</h1><ArchiveList result={result} path={path(item.slug)}/></>;
}
