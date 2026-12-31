import { useEffect } from 'react';
import { readingProgress } from './motion';

/** Attach only to server-rendered article markup, and never to related items. */
export function useReadingProgress(pathname: string) {
  useEffect(() => {
    if (!/^\/post\/[1-9]\d*\/?$/.test(pathname)) return;
    const root = document.getElementById('main');
    if (!root) return;
    let activeBar: HTMLElement | null = null;
    let activeArticle: HTMLElement | null = null;
    let activeId: string | undefined;
    let activeGauge: HTMLElement | null = null;
    let release: (() => void) | undefined;
    function sync() {
      const bar = root!.querySelector<HTMLElement>('.sas-reading-progress[data-reading-article]');
      const article = root!.querySelector<HTMLElement>('#sas-reading-article');
      const id = bar?.dataset.readingArticle;
      const gauge = article?.querySelector<HTMLElement>('.reading-gauge') ?? null;
      if (bar === activeBar && article === activeArticle && id === activeId && gauge === activeGauge) return;
      release?.();
      release = undefined;
      activeBar = bar;
      activeArticle = article;
      activeId = id;
      activeGauge = gauge;
      if (!bar || !article || !id) return;
      let frame = 0;
      let last = -1;
      const number = gauge?.querySelector<HTMLElement>('[data-reading-number]');
      function update() {
        frame = 0;
        const rect = article!.getBoundingClientRect();
        const value = readingProgress(rect.top, rect.bottom, window.innerHeight);
        const percent = Math.round(value * 100);
        bar!.style.setProperty('--reading-progress', String(value));
        if (last !== percent) {
          last = percent;
          bar!.setAttribute('aria-valuenow', String(percent));
          if(gauge&&number){
            gauge.style.setProperty('--stroke-percent', String(percent));
            // Update only at real integer thresholds, not every scroll frame.
            number.textContent = String(percent);
            gauge.dataset.ready = 'true';
          }
        }
        bar!.dataset.ready = 'true';
      }
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
      observer?.observe(article);
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      article.addEventListener('load', schedule, true);
      update();
      release = () => {
        if (frame) cancelAnimationFrame(frame);
        observer?.disconnect();
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        article.removeEventListener('load', schedule, true);
        delete bar.dataset.ready;
        bar.style.removeProperty('--reading-progress');
        bar.setAttribute('aria-valuenow', '0');
        if(gauge&&number){
          delete gauge.dataset.ready;
          gauge.style.removeProperty('--stroke-percent');
          number.textContent='0';
        }
      };
    }
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-reading-article'] });
    return () => {
      mutations.disconnect();
      release?.();
    };
  }, [pathname]);
}
