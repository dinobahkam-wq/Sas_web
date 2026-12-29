import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { canonical, westernDigits } from '@/lib/format';
import { relatedCategory,relatedItems } from '@/lib/content-pages';
import { ArticleView } from '@/components/article-view';

type Props={params:Promise<{id:string}>};
export const revalidate=300;
export function generateStaticParams(){return [];}
const getArticle=cache(async (id:string)=>{
  if(!/^[1-9]\d*$/.test(id)||!Number.isSafeInteger(Number(id)))notFound();
  const article=await wordpress.getPost(Number(id));if(!article)notFound();return article;
});

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const article=await getArticle((await params).id);
  return {
    title:westernDigits(article.title),
    description:westernDigits(article.excerpt)||undefined,
    alternates:{canonical:canonical(article.path)},
    openGraph:{type:'article',title:westernDigits(article.title),description:westernDigits(article.excerpt)||undefined,url:canonical(article.path),publishedTime:article.publishedAt||undefined,modifiedTime:article.modifiedAt||undefined,images:article.image?[{url:article.image.url,alt:westernDigits(article.image.alt)}]:undefined}
  };
}

export default async function PostPage({params}:Props){
  const article=await getArticle((await params).id);
  const category=relatedCategory(article);
  // The secondary rail never prevents reading the requested article if its request fails.
  const related=category&&category!==1?await wordpress.listPosts({categoryIds:[category],perPage:5}).then(result=>relatedItems(result.items,article.id)).catch(error=>{
    console.warn('SAS: optional related-material request failed',error instanceof Error?error.name:'unknown');return [];
  }):[];
  return <ArticleView article={article} related={related}/>;
}
