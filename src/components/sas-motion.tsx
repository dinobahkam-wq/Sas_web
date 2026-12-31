import { useEffect, useRef } from 'react';
import { motion,polishedMotion } from '@/lib/motion';

// Adapted from SAS_Platform/src/components/sas-public-scroll-reveal.tsx
// (482e8da2578793f8e4de994f4f102d63aecce9af). Unlike the legacy broad selector
// scan, this version only observes explicit public editorial landmarks.
const selector = '[data-sas-reveal]';
const noReveal = '[data-sas-no-reveal], [hidden], [inert], [aria-hidden="true"]';

// This hook is imported by the existing SiteHeader client boundary.
// No independently streamed client element, Suspense, or search-param bailout.
export function useSasMotion(pathname: string) {
  const previousRoute = useRef<string | null>(null);
  useEffect(() => {
    const root = document.getElementById('main');
    if (!root || !('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;
    const polished = document.body.classList.contains('sas-interaction-polish');
    const policy = polished ? polishedMotion : motion;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const print = window.matchMedia('print');
    const allowed = () => !reduced.matches && !print.matches && !document.hidden;
    let seen = new WeakSet<Element>();
    const observed = new Set<HTMLElement>();
    const active = new Map<HTMLElement, Animation>();
    let frame = 0;
    let stopped = false;

    function finish(element: HTMLElement) {
      const animation = active.get(element);
      active.delete(element);
      animation?.cancel();
    }
    function animate(element: HTMLElement, frames: Keyframe[], duration: number, id: string) {
      if (!allowed() || stopped || !element.isConnected) return;
      finish(element);
      const animation = element.animate(frames, { duration, easing: policy.easing, fill: 'none' });
      animation.id = id;
      active.set(element, animation);
      const done = () => { if (active.get(element) === animation) active.delete(element); };
      animation.addEventListener('finish', done, { once: true });
      animation.addEventListener('cancel', done, { once: true });
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const isHeading = element.dataset.sasReveal === 'heading';
        if (!entry.isIntersecting) {
          if (isHeading) {
            seen.delete(element);
            finish(element);
          }
          continue;
        }
        if (entry.intersectionRatio < policy.revealThreshold) continue;
        if (isHeading && seen.has(element)) continue;
        if (!isHeading) {
          observer.unobserve(element);
          observed.delete(element);
        }
        seen.add(element);
        if (!allowed() || element.closest(noReveal) || element.contains(document.activeElement)) continue;
        animate(element, isHeading ? [
          { opacity: 0, transform: 'translateY(18px)', clipPath: 'inset(-0.1em 0 100% 0)' },
          { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(-0.25em 0 -0.25em 0)' },
        ] : [
          { opacity: policy.revealOpacity, transform: `translateY(${policy.revealOffset}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ], isHeading ? 1200 : policy.revealDuration, 'sas-scroll-reveal');
      }
    }, { threshold: [0, policy.revealThreshold], rootMargin: '0px 0px -2% 0px' });

    function scan() {
      frame = 0;
      if (stopped) return;
      // Path changes are signalled by the existing header's usePathname hook.
      // A query-only change that replaces main content is observed here after
      // commit; no router patch, continuous polling, or Suspense is required.
      const route = window.location.pathname + window.location.search;
      if (previousRoute.current !== route) {
        const entering = previousRoute.current !== null;
        previousRoute.current = route;
        cancelAll();
        seen = new WeakSet<Element>();
        if (entering) animate(root!, [{ opacity: policy.pageOpacity }, { opacity: 1 }], policy.pageDuration, 'sas-page-entry');
      }
      // Removed/filtered results cannot accumulate observer references.
      for (const element of observed) if (!root!.contains(element)) {
        observer.unobserve(element); observed.delete(element);
      }
      for (const element of active.keys()) if (!root!.contains(element) && element !== root) finish(element);
      if (!allowed()) return;
      for (const element of root!.querySelectorAll<HTMLElement>(selector)) {
        if ((!polished && element.dataset.sasReveal === 'polish') || seen.has(element) || observed.has(element) || element.closest(noReveal)) continue;
        // A heading or a card is a leaf animation target, never an animated subtree within another target.
        if (element.parentElement?.closest(selector)) continue;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        // Never fade server content already on screen at hydration/navigation.
        // Horizontal spotlight items can still reveal when deliberately scrolled into view.
        if (rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0) {
          seen.add(element);
          if (element.dataset.sasReveal === 'heading') {
            observed.add(element);
            observer.observe(element);
          }
          continue;
        }
        observed.add(element);
        observer.observe(element);
      }
    }
    function schedule() {
      if (!stopped && !frame) frame = requestAnimationFrame(scan);
    }
    function cancelAll() {
      observer.disconnect();
      observed.clear();
      for (const element of active.keys()) finish(element);
    }
    function preferenceChanged() {
      if (!allowed()) cancelAll();
      else schedule();
    }
    function focusChanged(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>(selector);
      if (element) {
        observer.unobserve(element);
        observed.delete(element);
        seen.add(element);
        finish(element);
      }
      // Keyboard users never wait for an incoming page to reach full opacity.
      finish(root!);
    }
    scan();
    const mutations = new MutationObserver(records => {
      // Reading percentage updates originate in an aria-hidden gauge. They must
      // not trigger a new editorial scan on every integer scroll threshold.
      if (records.some(record => {
        const element = record.target instanceof Element ? record.target : record.target.parentElement;
        return !element?.closest('.reading-gauge');
      })) schedule();
    });
    mutations.observe(root, { childList: true, subtree: true, characterData: true });
    reduced.addEventListener('change', preferenceChanged);
    print.addEventListener('change', preferenceChanged);
    document.addEventListener('visibilitychange', preferenceChanged);
    root.addEventListener('focusin', focusChanged);
    window.addEventListener('beforeprint', cancelAll);
    window.addEventListener('afterprint', schedule);
    return () => {
      stopped = true;
      if (frame) cancelAnimationFrame(frame);
      mutations.disconnect();
      cancelAll();
      reduced.removeEventListener('change', preferenceChanged);
      print.removeEventListener('change', preferenceChanged);
      document.removeEventListener('visibilitychange', preferenceChanged);
      root.removeEventListener('focusin', focusChanged);
      window.removeEventListener('beforeprint', cancelAll);
      window.removeEventListener('afterprint', schedule);
    };
  }, [pathname]);
}
