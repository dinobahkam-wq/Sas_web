import type { ArticleImage } from './wordpress/normalize';

export type EditorialImageKind = 'paper' | 'portrait' | 'photo' | 'unknown';

// Older images may lack meaningful media alt text. This cover is identifiable
// in the owner's reviewed homepage; match both post and original file so a
// subsequent WordPress replacement will not inherit this presentation.
const verifiedLegacyCovers: Readonly<Record<number, string>> = {
  1776: 'IMG-20250823-WA0125.jpg',
};

export function imagePresentation(image: ArticleImage, articleId: number) {
  const {width, height} = image;
  const known = typeof width === 'number' && typeof height === 'number'
    && Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;
  const ratio = known ? width / height : 16 / 9;
  let file = '';
  try { file = decodeURIComponent(new URL(image.url).pathname.split('/').pop() || ''); }
  catch { /* Unrecognized metadata is not evidence of a cover. */ }
  const coverEvidence = /^\s*غلاف(?:\s|[:：-]|$)/u.test(image.alt)
    || /(?:^|[-_.\s])cover(?:[-_.\s]|$)/i.test(file)
    || verifiedLegacyCovers[articleId] === file;
  const kind: EditorialImageKind = !known ? 'unknown'
    : ratio < 1 && coverEvidence ? 'paper'
    : ratio < 1 ? 'portrait'
    : 'photo';
  return {kind, ratio, known};
}
