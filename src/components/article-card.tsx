import { NavigationLink as Link } from '@/components/navigation-link';
import type { Article } from '@/lib/wordpress/normalize';
import { westernDigits } from '@/lib/format';
import { categoryIdFor, categoryLabelFor, summaryForCard } from '@/lib/editorial-products';
import { categoryTone } from '@/lib/editorial-identity';
import { CategoryPill, DatePill } from './article-meta';
import { EditorialImage } from './editorial-image';
import { opinionByline } from '@/lib/editorial-byline';

export const isStudy = (article: Article) =>
  article.categoryIds.some((id) => [10, 15].includes(id));

export const isResearch = (article: Article) =>
  article.categoryIds.some((id) => [10, 14, 15, 16].includes(id));

export function primaryCategoryLabel(article: Article, preferredCategoryIds: readonly number[] = []): string | null {
  return categoryLabelFor(article.categoryIds, preferredCategoryIds);
}

type CardVariant = 'normal' | 'lead' | 'compact' | 'row' | 'text' | 'news' | 'analysis' | 'opinion' | 'news-row';

export function ArticleCard({
  article,
  variant = 'normal',
  showExcerpt = true,
  preferredCategoryIds = [],
  headingLevel = 'h3',
}: {
  article: Article;
  variant?: CardVariant;
  showExcerpt?: boolean;
  preferredCategoryIds?: readonly number[];
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const image = article.image;
  const isRow = ['row','compact','analysis','news-row'].includes(variant);
  const isTextOnly = variant === 'text' || variant === 'opinion';
  const category = primaryCategoryLabel(article, preferredCategoryIds);
  const tone = categoryTone(categoryIdFor(article.categoryIds, preferredCategoryIds));
  const byline = tone==='opinion' ? opinionByline(article) : null;
  const excerpt = byline?.excerpt ?? article.excerpt;

  const visual =
    !isTextOnly && image ? (
      <Link
        className="card-media editorial-media"
        href={article.path}
        tabIndex={-1}
        aria-hidden="true"
      >
        <EditorialImage image={image} articleId={article.id} eager={variant === 'lead'}/>
      </Link>
    ) : null;

  const details = (
    <div className="card-details">
      {(category || article.publishedAt) && (
        <div className="card-meta-row">
          <CategoryPill category={category}/>
          <DatePill publishedAt={article.publishedAt}/>
        </div>
      )}
      {byline && <div className="card-byline">
        <span className="author-avatar" aria-hidden="true">{byline.initials}</span>
        <span className="author-name">{byline.name}</span>
      </div>}
      <Heading className="card-title">
        <Link href={article.path}><span className="title-ink">{westernDigits(article.title)}</span></Link>
      </Heading>
      {showExcerpt && (!isRow || variant === 'analysis') && variant !== 'news' && excerpt && (
        <p className="card-excerpt">
          {westernDigits(summaryForCard(excerpt, variant === 'analysis' ? 125 : 155))}
        </p>
      )}
    </div>
  );

  const variantClass = isRow
    ? 'variant-row'
    : isTextOnly
      ? 'variant-text'
      : variant === 'news'
        ? 'variant-news'
        : 'variant-normal';

  return (
    <article data-sas-reveal="card" data-editorial-tone={tone} className={`editorial-card ${variantClass} layout-${variant}${!visual ? ' no-image' : ''}`}>
      {isRow ? (
        <>
          {details}
          {visual}
        </>
      ) : (
        <>
          {visual}
          {details}
        </>
      )}
    </article>
  );
}
