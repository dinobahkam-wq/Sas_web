import test from 'node:test';
import assert from 'node:assert/strict';
import { readingProgress, motion } from '../src/lib/motion';
import { readFileSync } from 'node:fs';

test('reading progress follows the article only, clamps and handles short articles',()=>{
  assert.equal(readingProgress(140,2140,800),0);
  assert.equal(readingProgress(0,2000,800),0);
  assert.equal(readingProgress(-600,1400,800),0.5);
  assert.equal(readingProgress(-1200,800,800),1);
  assert.equal(readingProgress(-3000,-1000,800),1);
  assert.equal(readingProgress(100,600,800),1);
  assert.equal(readingProgress(200,850,800),0);
  assert.equal(readingProgress(0,0,800),0);
  assert.equal(readingProgress(NaN,1000,800),0);
  assert.equal(readingProgress(0,1000,0),0);
});

test('motion policy is short, readable and never offsets reading progress',()=>{
  assert.ok(motion.revealDuration<=500 && motion.pageDuration<=250);
  assert.ok(motion.revealOpacity>=0.7 && motion.pageOpacity>=0.8);
  assert.ok(motion.revealOffset<=12);
});

test('the enhancement is scoped to explicit public targets and reduced motion',()=>{
  const css=readFileSync('src/app/motion.css','utf8');
  const engine=readFileSync('src/components/sas-motion.tsx','utf8');
  const header=readFileSync('src/components/site-header.tsx','utf8');
  const layout=readFileSync('src/app/layout.tsx','utf8');
  assert.match(engine,/getElementById\('main'\)/);
  assert.match(engine,/\[data-sas-reveal\]/);
  assert.match(engine,/prefers-reduced-motion: reduce/);
  assert.match(engine,/observer\.disconnect\(\)/);
  assert.doesNotMatch(engine,/blur\(|setInterval\(|preventDefault\(/);
  assert.match(engine,/window\.innerHeight/);
  assert.match(css,/prefers-reduced-motion: reduce/);
  assert.match(css,/grid-template-rows: 0fr/);
  assert.match(css,/grid-template-rows: 1fr/);
  assert.match(css,/data-media-kind="photo"\]\[data-fit-wide="cover"/);
  assert.match(css,/\.sas-reading-progress \{ display: none !important; \}/);
  assert.match(header,/inert=\{!menuOpen\}/);
  assert.doesNotMatch(layout,/SasMotion|useSearchParams/);
  assert.match(header,/useSasMotion\(pathname\)/);
  assert.match(header,/useReadingProgress\(pathname\)/);
  assert.doesNotMatch(engine,/\b(?:useSearchParams|usePathname)\s*\(|export function SasMotion/);
  assert.match(engine,/window\.location\.pathname \+ window\.location\.search/);
  const progressMarkup=readFileSync('src/components/reading-progress.tsx','utf8');
  const progressClient=readFileSync('src/lib/reading-progress-client.ts','utf8');
  assert.doesNotMatch(progressMarkup,/['"]use client['"]|useEffect|useRef/);
  assert.match(progressMarkup,/data-reading-article=\{articleId\}/);
  assert.match(progressClient,/readingProgress\(rect\.top, rect\.bottom, window\.innerHeight\)/);
  assert.match(progressClient,/window\.removeEventListener\('scroll'/);
  assert.doesNotMatch(css,/animation-iteration-count:\s*infinite/);
});
