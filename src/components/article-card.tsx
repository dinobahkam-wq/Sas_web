import Link from 'next/link';
import type { Article } from '@/lib/wordpress/normalize';
import { formatDate } from '@/lib/format';
import { categoryLabelFor, summaryForCard } from '@/lib/editorial-products';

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
  const dateText = formatDate(article.publishedAt);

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
          alt={image.alt}
          loading={variant === 'lead' ? 'eager' : 'lazy'}
          decoding="async"
          width={image.width || undefined}
          height={image.height || undefined}
        />
      </Link>
    ) : null;

  const details = (
    <div className="card-details">
      {(category || dateText) && (
        <div className="card-meta-row">
          {category && <span className="card-category">{category}</span>}
          {category && dateText && <span className="meta-dot" aria-hidden="true">·</span>}
          {dateText && <time dateTime={article.publishedAt || undefined}>{dateText}</time>}
        </div>
      )}
      <Heading className="card-title">
        <Link href={article.path}>{article.title}</Link>
      </Heading>
      {showExcerpt && !isRow && variant !== 'news' && article.excerpt && (
        <p className="card-excerpt">
          {summaryForCard(article.excerpt, 155)}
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
    <article className={`editorial-card ${variantClass}${!visual ? ' no-image' : ''}`}>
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
