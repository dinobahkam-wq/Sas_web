import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { canonical,safePage,westernDigits } from '@/lib/format';
import { categoryPath,pageHref } from '@/lib/content-pages';
import { ArchiveList } from '@/components/archive-list';
import { CategoryNavigation } from '@/components/category-navigation';
import { PageHeading } from '@/components/page-heading';
import { sectionIcon } from '@/lib/editorial-identity';

type Props={params:Promise<{slug:string}>;searchParams:Promise<{page?:string|string[]}>};
const categories=cache(()=>wordpress.listCategories());
const category=cache(async (slug:string)=>{
  const cats=await categories();
  const item=cats.find(c=>c.slug===slug||(slug==='local-sport'&&c.id===7));
  if(!item)notFound();return item;
});
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const item=await category((await params).slug),page=safePage((await searchParams).page);
  return {title:westernDigits(item.name),alternates:{canonical:canonical(pageHref(categoryPath(item.slug),page))}};
}
export default async function CategoryPage({params,searchParams}:Props){
  const item=await category((await params).slug),page=safePage((await searchParams).page);
  const result=await wordpress.listPosts({categoryIds:[item.id],page,perPage:12}).catch(error=>{
    if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
  });
  const cats=(await categories()).filter(c=>c.count>0||c.id===item.id);
  return <div className="inner-page">
    <PageHeading icon={sectionIcon([item.id])} title={item.name} parents={[{label:'الأرشيف',href:'/archive'}]}/>
    <CategoryNavigation categories={cats} allHref="/archive" activeId={item.id}/>
    <ArchiveList result={result} path={categoryPath(item.slug)} preferredCategoryIds={[item.id]} textOnly={item.id===11}/>
  </div>;
}
