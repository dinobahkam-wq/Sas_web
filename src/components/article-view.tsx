import Link from 'next/link';
import type { Article } from '@/lib/wordpress/normalize';
import { canonical,formatDate,isIndexable } from '@/lib/format';
import { articlePresentation,sectionForArticle } from '@/lib/content-pages';
import { categoryLabelFor } from '@/lib/editorial-products';
import { Breadcrumbs } from './page-heading';
import { CopyArticleLink } from './article-actions';
import { ArticleCard } from './article-card';

function FeaturedImage({article,cover=false}:{article:Article;cover?:boolean}){
  const image=article.image;
  if(!image)return null;
  return <figure className={cover?'document-cover':'article-hero'}>
    <img src={image.url} alt={image.alt} width={image.width||undefined} height={image.height||undefined} loading="eager" decoding="async"/>
  </figure>;
}

function Documents({article}:{article:Article}){
  if(!article.documents.length)return null;
  return <section className="document-links" aria-labelledby="documents-title">
    <h2 id="documents-title">الوثائق المرفقة</h2>
    <ul>{article.documents.map(doc=><li key={doc.url}>
      <a className="document-action" href={doc.url} target="_blank" rel="noopener noreferrer">
        <span className="file-type" dir="ltr">PDF</span>
        <span className="document-label">{doc.label}</span>
        <span className="sr-only"> (يفتح في نافذة جديدة)</span>
        <span aria-hidden="true">↗</span>
      </a>
    </li>)}</ul>
  </section>;
}

function ArticleBody({article}:{article:Article}){
  return article.bodyHtml?<div className="article-body" dangerouslySetInnerHTML={{__html:article.bodyHtml}}/>:<p className="notice">لا يوجد نص منشور لهذه المادة.</p>;
}

export function ArticleView({article,related}:{article:Article;related:Article[]}){
  const section=sectionForArticle(article.categoryIds);
  const category=categoryLabelFor(article.categoryIds,section?.categoryIds);
  const hasDocuments=articlePresentation(article)==='document';
  const published=formatDate(article.publishedAt);
  // During local review, share the actual public WordPress permalink, not localhost.
  const shareUrl=isIndexable()?canonical(article.path):(article.originalLink||canonical(article.path));
  return <div className={'article-page'+(hasDocuments?' document-page':'')}>
    <article className="article-shell">
      <Breadcrumbs parents={section?[{label:section.title,href:'/'+section.slug}]:[]} current="المادة"/>
      <header className="article-heading">
        {category&&<div className="article-kicker">{section?<Link href={'/'+section.slug}>{category}</Link>:category}</div>}
        <h1 className="page-title article-title">{article.title}</h1>
        <div className="article-toolbar">
          <div className="article-meta">
            {published&&<time dateTime={article.publishedAt||undefined}>{published}</time>}
            {article.publisher&&<span>نُشرت بواسطة: {article.publisher}</span>}
          </div>
          <CopyArticleLink url={shareUrl}/>
        </div>
      </header>
      {hasDocuments?<div className="document-layout">
        <aside className="article-resources" aria-label="الغلاف والوثائق">
          <FeaturedImage article={article} cover/>
          <Documents article={article}/>
        </aside>
        <div className="article-reading"><ArticleBody article={article}/></div>
      </div>:<div className="article-reading">
        <FeaturedImage article={article}/>
        <ArticleBody article={article}/>
      </div>}
      {section&&<div className="article-back"><Link className="outline-button" href={'/'+section.slug}>المزيد في {section.title}</Link></div>}
    </article>
    {related.length>0&&<section className="related-section" aria-labelledby="related-title">
      <h2 id="related-title">مواد أخرى من القسم</h2>
      <div className="card-grid">{related.map(item=><ArticleCard key={item.id} article={item} headingLevel="h3" showExcerpt={false} preferredCategoryIds={section?.categoryIds}/>)}</div>
    </section>}
  </div>;
}
