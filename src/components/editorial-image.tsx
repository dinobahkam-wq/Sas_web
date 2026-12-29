import type { CSSProperties } from 'react';
import type { ArticleImage } from '@/lib/wordpress/normalize';
import { imagePresentation, imageCardFit } from '@/lib/editorial-image';
import { westernDigits } from '@/lib/format';

/** Same artwork treatment across every card; reading images keep the original. */
export function EditorialImage({image, articleId, reading = false, eager = false}: {
  image: ArticleImage;
  articleId: number;
  reading?: boolean;
  eager?: boolean;
}) {
  const {kind, ratio, known} = imagePresentation(image, articleId);
  const style = {
    '--media-ratio': ratio,
    '--media-fit-wide': Math.min(100, ratio / (16 / 9) * 100) + '%',
    '--media-fit-compact': Math.min(100, ratio / (4 / 3) * 100) + '%',
    '--media-fit-square': Math.min(100, ratio * 100) + '%',
    '--media-mobile-width': Math.min(260, ratio * 360) + 'px',
    '--media-reading-width': known ? Math.min(image.width!, ratio * 590) + 'px' : '100%',
    '--media-reading-mobile-width': known ? Math.min(image.width!, ratio * 400) + 'px' : '100%',
  } as CSSProperties;
  return <span className="media-artwork" data-media-kind={kind} data-fit-wide={reading ? undefined : imageCardFit(image,articleId,16/9)} data-fit-compact={reading ? undefined : imageCardFit(image,articleId,4/3)} style={style}>
    <img className={reading ? 'reading-image' : 'card-image'}
      src={reading ? image.url : image.cardUrl}
      alt={westernDigits(image.alt)}
      width={known ? image.width! : undefined}
      height={known ? image.height! : undefined}
      loading={eager ? 'eager' : 'lazy'} decoding="async"/>
  </span>;
}
