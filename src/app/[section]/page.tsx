import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { WordPressError } from '@/lib/wordpress/client';
import { getSection, archivePath } from '@/lib/sections';
import { canonical,safePage } from '@/lib/format';
import { editorialProducts } from '@/lib/editorial-products';
import { sectionIcon } from '@/lib/editorial-identity';
import { pageHref } from '@/lib/content-pages';
import { ArchiveList } from '@/components/archive-list';
import { PageHeading } from '@/components/page-heading';
import { CategoryNavigation } from '@/components/category-navigation';

type Props={params:Promise<{section:string}>;searchParams:Promise<{page?:string|string[]}>};
const aboutAlias='عن-المنصة';
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const {section}=await params, config=getSection(section), page=safePage((await searchParams).page);
  if(section===aboutAlias)return {title:'عن ساس',alternates:{canonical:canonical('/about')}};
  if(section!=='archive'&&!config)notFound();
  return {title:config?.title||'الأرشيف',alternates:{canonical:canonical(pageHref(archivePath(section),page))}};
}
export default async function SectionPage({params,searchParams}:Props){
  const {section}=await params, config=getSection(section), page=safePage((await searchParams).page);
  if(section===aboutAlias)redirect('/about');
  if(section!=='archive'&&!config)notFound();
  const showCategories=section==='archive'||Boolean(config&&config.categoryIds.length>1);
  const [result,categories]=await Promise.all([
    wordpress.listPosts({categoryIds:config?.categoryIds,perPage:12,page}).catch(error=>{
      if(error instanceof WordPressError&&error.code==='rest_post_invalid_page_number')notFound();throw error;
    }),
    showCategories?wordpress.listCategories():Promise.resolve([])
  ]);
  const available=categories.filter(category=>category.count>0&&(!config||config.categoryIds.includes(category.id)));
  const product=Object.values(editorialProducts).find(product=>product.active&&product.href===archivePath(section));
  return <div className="inner-page">
    <PageHeading icon={sectionIcon(config?.categoryIds,section)} title={config?.title||'الأرشيف'} description={product?.description}/>
    <CategoryNavigation categories={available} allHref={archivePath(section)}/>
    <ArchiveList result={result} path={archivePath(section)} preferredCategoryIds={config?.categoryIds} textOnly={section==='articles-opinions'}/>
  </div>;
}
