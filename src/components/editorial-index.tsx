import { NavigationLink as Link } from '@/components/navigation-link';
import type { Article } from '@/lib/wordpress/normalize';
import { westernDigits } from '@/lib/format';
import { categoryIdFor, categoryLabelFor, summaryForCard } from '@/lib/editorial-products';
import { categoryTone } from '@/lib/editorial-identity';
import { opinionByline } from '@/lib/editorial-byline';
import { CategoryPill, DatePill } from './article-meta';
import { EditorialImage } from './editorial-image';
import { indexPlacements, type IndexMode } from '@/lib/editorial-experience';

export function IndexEntry({article, mode, feature=false, preferredCategoryIds=[], headingLevel='h2'}: {
  article: Article; mode: IndexMode; feature?: boolean; preferredCategoryIds?: readonly number[]; headingLevel?: 'h2'|'h3';
}) {
  const Heading = headingLevel;
  const tone = categoryTone(categoryIdFor(article.categoryIds, preferredCategoryIds));
  const byline = opinionByline(article);
  const image = mode !== 'opinion' && article.image;
  const summary = mode !== 'news' && mode !== 'visual' && (byline?.excerpt ?? article.excerpt);
  return <article className={'index-entry'+(feature?' index-feature':'')+(image?' has-media':'')} data-editorial-tone={tone} data-sas-reveal="polish">
    <div className="index-copy">
      <div className="index-meta card-meta-row"><CategoryPill category={categoryLabelFor(article.categoryIds,preferredCategoryIds)}/><DatePill publishedAt={article.publishedAt}/></div>
      <Heading className="index-title"><Link href={article.path}>{westernDigits(article.title)}</Link></Heading>
      {byline&&<p className="index-byline">{westernDigits(byline.name)}</p>}
      {!feature&&summary&&<p className="index-excerpt">{westernDigits(summaryForCard(summary,145))}</p>}
    </div>
    {feature&&summary&&<p className="index-feature-summary">{westernDigits(summaryForCard(summary,240))}</p>}
    {image&&<div className="index-media" aria-hidden="true"><EditorialImage image={image} articleId={article.id} eager={feature}/></div>}
  </article>;
}
export function EditorialIndex({items,mode,page,preferredCategoryIds=[]}: {
  items: Article[]; mode: IndexMode; page: number; preferredCategoryIds?: readonly number[];
}) {
  return <div className="inner-card-grid edition-index" data-index-mode={mode}>
    {indexPlacements(items,mode,page).map(({item,feature})=><IndexEntry key={item.id} article={item} mode={mode} feature={feature} preferredCategoryIds={preferredCategoryIds} headingLevel={mode==='search'?'h3':'h2'}/>)}
  </div>;
}
