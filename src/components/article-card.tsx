import Link from 'next/link';
import type { Article } from '@/lib/wordpress/normalize';
import { formatDate } from '@/lib/format';
export const isResearch=(article:Article)=>article.categoryIds.some(id=>[10,14,15,16].includes(id));
export function ArticleCard({article,variant='normal'}:{article:Article;variant?:'normal'|'lead'|'compact'}){
  const image=article.image, compact=variant==='compact';
  const visual=image&&<Link href={article.path} tabIndex={-1} aria-hidden="true"><img className={'card-image'+(isResearch(article)?' research':'')} src={image.cardUrl} alt={image.alt} loading={variant==='lead'?'eager':'lazy'} decoding="async" width={image.width||undefined} height={image.height||undefined}/></Link>;
  const details=<div><h2 className="card-title"><Link href={article.path}>{article.title}</Link></h2><time className="meta" dateTime={article.publishedAt||undefined}>{formatDate(article.publishedAt)}</time>{!compact&&article.excerpt&&<p className="excerpt">{article.excerpt.length>160?article.excerpt.slice(0,157)+'…':article.excerpt}</p>}</div>;
  return <article className={'editorial-card '+variant+(!image?' no-image':'')}>{compact?<>{details}{visual}</>:<>{visual}{details}</>}</article>;
}
