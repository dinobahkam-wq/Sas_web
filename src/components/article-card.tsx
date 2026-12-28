import Link from 'next/link';
import type { Article } from '@/lib/wordpress/normalize';
import { formatDate } from '@/lib/format';

export const isStudy = (article: Article) =>
  article.categoryIds.some((id) => [10, 15].includes(id));

export const isResearch = (article: Article) =>
  article.categoryIds.some((id) => [10, 14, 15, 16].includes(id));

const CATEGORY_LABELS: Record<number, string> = {
  10: 'تقارير ودراسات',
  14: 'تحليلات سياسية',
  15: 'دراسات اجتماعية',
  16: 'قراءات اقتصادية',
  11: 'مقالات وآراء',
  9: 'الصحافة الدولية',
  4: 'أخبار حضرموت',
  5: 'أخبار محلية',
  6: 'أخبار عربية ودولية',
  8: 'المجتمع المدني',
  19: 'الاقتصاد',
  20: 'مال وأعمال',
  7: 'رياضة محلية',
  13: 'رياضة عربية ودولية',
  17: 'الطب والصحة',
  18: 'ثقافة وفن',
  21: 'الطقس',
  3: 'بودكاست',
};

export function primaryCategoryLabel(article: Article): string | null {
  for (const id of article.categoryIds) {
    if (CATEGORY_LABELS[id]) return CATEGORY_LABELS[id];
  }
  return null;
}

type CardVariant = 'normal' | 'lead' | 'compact' | 'row' | 'text' | 'news';

export function ArticleCard({
  article,
  variant = 'normal',
  showExcerpt = true,
}: {
  article: Article;
  variant?: CardVariant;
  showExcerpt?: boolean;
}) {
  const image = article.image;
  const isRow = variant === 'row' || variant === 'compact';
  const isTextOnly = variant === 'text';
  const category = primaryCategoryLabel(article);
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
      <h3 className="card-title">
        <Link href={article.path}>{article.title}</Link>
      </h3>
      {showExcerpt && !isRow && variant !== 'news' && article.excerpt && (
        <p className="card-excerpt">
          {article.excerpt.length > 155 ? article.excerpt.slice(0, 152) + '…' : article.excerpt}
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
