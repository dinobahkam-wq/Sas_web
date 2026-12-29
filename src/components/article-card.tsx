import Link from 'next/link';
import type { Article } from '@/lib/wordpress/normalize';
import { westernDigits } from '@/lib/format';
import { categoryIdFor, categoryLabelFor, summaryForCard } from '@/lib/editorial-products';
import { categoryTone } from '@/lib/editorial-identity';
import { CategoryPill, DatePill } from './article-meta';

export const isStudy = (article: Article) =>
  article.categoryIds.some((id) => [10, 15].includes(id));

export const isResearch = (article: Article) =>
  article.categoryIds.some((id) => [10, 14, 15, 16].includes(id));

export function primaryCategoryLabel(article: Article, preferredCategoryIds: readonly number[] = []): string | null {
  return categoryLabelFor(article.categoryIds, preferredCategoryIds);
}

type CardVariant = 'normal' | 'lead' | 'compact' | 'row' | 'text' | 'news';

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
  const isRow = variant === 'row' || variant === 'compact';
  const isTextOnly = variant === 'text';
  const category = primaryCategoryLabel(article, preferredCategoryIds);
  const tone = categoryTone(categoryIdFor(article.categoryIds, preferredCategoryIds));

  // Preserve full aspect ratio without cropping for study covers or portrait images.
  const isPortrait = Boolean(image?.width && image?.height && image.height > image.width);
  const preserveAspect = isPortrait || isStudy(article);

  const visual =
    !isTextOnly && image ? (
      <Link
        className={`card-media${preserveAspect ? ' preserve-cover' : ''}`}
        href={article.path}
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          className={`card-image${preserveAspect ? ' research' : ''}`}
          src={image.cardUrl}
          alt={westernDigits(image.alt)}
          loading={variant === 'lead' ? 'eager' : 'lazy'}
          decoding="async"
          width={image.width || undefined}
          height={image.height || undefined}
        />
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
      <Heading className="card-title">
        <Link href={article.path}><span className="title-ink">{westernDigits(article.title)}</span></Link>
      </Heading>
      {showExcerpt && !isRow && variant !== 'news' && article.excerpt && (
        <p className="card-excerpt">
          {westernDigits(summaryForCard(article.excerpt, 155))}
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
    <article data-editorial-tone={tone} className={`editorial-card ${variantClass}${!visual ? ' no-image' : ''}`}>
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
