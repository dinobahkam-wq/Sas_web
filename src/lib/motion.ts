// SAS Motion V1: measured, finite motion; no auto-playing backgrounds.
export const motion = {
  revealDuration: 420,
  revealOffset: 10,
  revealOpacity: 0.72,
  pageDuration: 200,
  pageOpacity: 0.86,
  easing: 'cubic-bezier(.22, 1, .36, 1)',
  revealThreshold: 0.08,
} as const;

// Stage five: distinct emphasis for screen entry, disclosure and direct input.
// Calibrated against bezier-easing in tests; the browser performs the actual animation.
export const polishCurves = {
  enter: [0.22, 0.78, 0.28, 1],
  respond: [0.25, 0.8, 0.25, 1],
  settle: [0.35, 0, 0.2, 1],
} as const;
export const cssCurve = (curve: readonly number[]) => 'cubic-bezier('+curve.join(', ')+')';
export const polishedMotion = {
  revealDuration: 310,
  revealOffset: 6,
  revealOpacity: 0.84,
  pageDuration: 160,
  pageOpacity: 0.92,
  easing: cssCurve(polishCurves.enter),
  revealThreshold: 0.08,
} as const;

/** 0–1 along the article, stopping before related stories and the footer. */
export function readingProgress(top: number, bottom: number, viewportHeight: number): number {
  if (![top, bottom, viewportHeight].every(Number.isFinite) || bottom <= top || viewportHeight <= 0) return 0;
  if (bottom <= viewportHeight) return 1;
  if (top >= 0) return 0;
  const travel = bottom - top - viewportHeight;
  return travel <= 0 ? 1 : Math.max(0, Math.min(1, -top / travel));
}
