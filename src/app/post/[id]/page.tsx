import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { wordpress } from '@/lib/wordpress/server';
import { canonical,formatDate } from '@/lib/format';
import { sections } from '@/lib/sections';
type Props={params:Promise<{id:string}>};
export const revalidate=300;
export function generateStaticParams(){return [];}
const getArticle=cache(async (id:string)=>{
  if(!/^[1-9]\d*$/.test(id)||!Number.isSafeInteger(Number(id)))notFound();
  const article=await wordpress.getPost(Number(id));if(!article)notFound();return article;
});
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const article=await getArticle((await params).id);
  return {title:article.title,description:article.excerpt||undefined,alternates:{canonical:canonical(article.path)},openGraph:{type:'article',title:article.title,description:article.excerpt||undefined,url:canonical(article.path),publishedTime:article.publishedAt||undefined,images:article.image?[{url:article.image.url,alt:article.image.alt}]:undefined}};
}
export default async function PostPage({params}:Props){
  const article=await getArticle((await params).id);
  const section=sections.find(s=>s.categoryIds.some(id=>article.categoryIds.includes(id)));
  return <article className="article">
    <nav aria-label="مسار الصفحة" className="breadcrumb"><Link href="/">الرئيسية</Link>{section&&<> / <Link href={'/'+section.slug}>{section.title}</Link></>}</nav>
    <h1 className="page-title">{article.title}</h1>
    <div className="article-meta"><time dateTime={article.publishedAt||undefined}>{formatDate(article.publishedAt)}</time>{article.publisher&&<span>النشر: {article.publisher}</span>}</div>
    {article.image&&<figure className="article-hero"><img src={article.image.url} alt={article.image.alt} width={article.image.width||undefined} height={article.image.height||undefined} decoding="async"/></figure>}
    {article.bodyHtml?<div className="article-body" dangerouslySetInnerHTML={{__html:article.bodyHtml}}/>:<p className="notice">لا يوجد نص منشور لهذه المادة.</p>}
    {article.documents.length>0&&<section className="document-links"><h2>الوثائق المرفقة</h2><ul>{article.documents.map(doc=><li key={doc.url}><a href={doc.url}>{doc.label}</a></li>)}</ul></section>}
  </article>;
}
