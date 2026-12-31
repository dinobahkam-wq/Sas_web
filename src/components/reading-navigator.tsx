import type { CSSProperties } from 'react';
import { EditorialIcon } from './editorial-icon';

/**
 * Adapts the SVG gauge from Magic UI Animated Circular Progress Bar
 * (MIT, Copyright (c) Magic UI; upstream blob cf175c78aee26163d581aa5baf85d5a95c0e8d39).
 * The existing article-only progress hook owns the value, not global page scroll.
 * Server markup remains usable without JS; the unmeasured gauge is not announced.
 */
export function ReadingNavigator({hasContents}:{hasContents:boolean}) {
  const circumference = 2 * Math.PI * 45;
  const percentPx = circumference / 100;
  return <nav className="reading-navigator" aria-label="أدوات القراءة" data-sas-no-reveal>
    <div className="reading-gauge" aria-hidden="true" style={{'--circumference':circumference,'--percent-to-px':percentPx+'px'} as CSSProperties}>
      <svg className="reading-gauge-ring" viewBox="0 0 100 100" fill="none" focusable="false" aria-hidden="true">
        <circle className="reading-gauge-track" cx="50" cy="50" r="45" strokeWidth="7"/>
        <circle className="reading-gauge-value" cx="50" cy="50" r="45" strokeWidth="7" strokeLinecap="round"/>
      </svg>
      <span className="reading-gauge-value-text" dir="ltr"><span data-reading-number>0</span>%</span>
      <span className="reading-gauge-label">القراءة</span>
    </div>
    <div className="reading-navigator-links">
      {hasContents&&<a href="#sas-article-contents"><EditorialIcon name="contents"/><span>المحتويات</span></a>}
      <a href="#sas-article-title"><EditorialIcon name="up"/><span>أعلى المادة</span></a>
    </div>
  </nav>;
}
