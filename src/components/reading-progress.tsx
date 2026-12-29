'use client';

import { useEffect, useRef } from 'react';
import { readingProgress } from '@/lib/motion';

/** Measures only this article, not the related-content rail or the footer. */
export function ReadingProgress({ articleId }: { articleId: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const article = document.getElementById('sas-reading-article');
    if (!bar || !article) return;
    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      const value = readingProgress(rect.top, rect.bottom, window.innerHeight);
      const percent = Math.round(value * 100);
      // Progress changes are functional, not animated (including reduced motion).
      bar.style.setProperty('--reading-progress', String(value));
      if (last !== percent) {
        last = percent;
        bar.setAttribute('aria-valuenow', String(percent));
      }
      bar.dataset.ready = 'true';
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(article);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Fallback for late-loading images in browsers without ResizeObserver.
    article.addEventListener('load', schedule, true);
    update();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      article.removeEventListener('load', schedule, true);
      delete bar.dataset.ready;
    };
  }, [articleId]);

  return <div className="sas-reading-progress" ref={ref} role="progressbar"
    aria-label="التقدم في قراءة المادة" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
    <span aria-hidden="true"/>
  </div>;
}
