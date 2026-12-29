import type { PortalKey } from './home-portal';

/** Local illustrative identity only. These assets never stand in for article
 * photographs, documentary maps, or actual data visualizations. */
export type SectionArtworkKey = PortalKey | 'spotlight';

export const sectionArtwork = {
  spotlight: '/brand/section-art/spotlight.webp',
  'study-report': '/brand/section-art/study-report.webp',
  'political-analysis': '/brand/section-art/political-analysis.webp',
  'economic-reading': '/brand/section-art/economic-reading.webp',
  opinion: '/brand/section-art/opinion.webp',
  'international-press': '/brand/section-art/international-press.webp',
  news: '/brand/section-art/news.webp',
} as const satisfies Record<SectionArtworkKey, string>;

export const sectionArtworkSize = { width: 432, height: 320 } as const;
