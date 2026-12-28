import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { wordpress, } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { getSection, archivePath } from '@/lib/sections';
import { canonical,safePage } from '@/lib/format';
import { ArchiveList } from '@/components/archive-list';
type Props={params:Promise<{section:string}>;searchParams:Promise<{page?:string|string[]}>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const {section}=await params, config=getSection(section), page=safePage((await searchParams).page);
  if(section!=='archive'&&!config)notFound();
  return {title:config?.title||'الأرشيف',alternates:{canonical:canonical(archivePath(section)+(page>1?'?page='+page:''))}};
}
export default async function SectionPage({params,searchParams}:Props){
  const {section}=await params, config=getSection(section), page=safePage((await searchParams).page);
  if(section!=='archive'&&!config)notFound();
  const result=await wordpress.listPosts({categoryIds:config?.categoryIds,perPage:12,page}).catch(error=>{
    if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
  });
  const categories=section==='archive'?await wordpress.listCategories():[];
  return <><h1 className="page-title">{config?.title||'أرشيف ساس'}</h1>
  {categories.length>0&&<nav className="archive-cats" aria-label="الأقسام">{categories.filter(c=>c.count>0).map(c=><Link key={c.id} href={'/post/category/'+encodeURIComponent(c.slug)}>{c.name}</Link>)}</nav>}
  <ArchiveList result={result} path={archivePath(section)}/></>;
}
