import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { readFileSync } from 'node:fs';
import { JournalDesk } from '../src/components/journal-desk';
import { planHomePortal } from '../src/lib/home-portal';
import { normalizePost } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';
import studyFixture from './fixtures/post-5934.json';
import newsFixture from './fixtures/post-5927.json';

const normalize = (data: unknown) => normalizePost(postSchema.parse(data), 'https://www.sas-media.net');
const study = normalize(studyFixture);
const news = normalize(newsFixture);

test('Journal renders actual study and news exactly once, without filling empty sections', () => {
  const plan = planHomePortal(new Map([['study-report', [study]], ['news', [news]]]));
  const $ = load(renderToStaticMarkup(createElement(JournalDesk, {plan})));
  assert.deepEqual($('.journal-title a').map((_,a)=>$(a).attr('href')).get(), ['/post/5934','/post/5927']);
  assert.equal($('.journal-section').length,2);
  assert.equal($('.journal-front').length,0);
  assert.equal($('.journal-perspectives').length,0);
  assert.equal($('.journal-media [data-media-kind="paper"] img').length,1);
  assert.equal($('.journal-media [data-media-kind="photo"] img').length,1);
  assert.equal($('.journal-title a').first().text().includes('ورقة تقدير موقف'),true);
  assert.equal($('.journal-meta time').length,2);
  assert.equal($('.journal-media[aria-hidden="true"][tabindex="-1"]').length,2);
  assert.equal($('.section-header-art').length,0);
});

test('Journal front page uses the same editorial picks and safe no-media layout', () => {
  // Synthetic input exercises presentation only. No fixture is wired into the public app.
  const lead = {...study, id:9001, path:'/post/9001', title:'اختبار عرض دون صورة',image:null};
  const plan = planHomePortal(new Map([['study-report',[lead,study]],['news',[news]]]));
  const $ = load(renderToStaticMarkup(createElement(JournalDesk, {plan})));
  assert.equal($('.journal-front .journal-article--feature').length,1);
  assert.equal($('.journal-front .journal-article--feature.has-media').length,0);
  assert.deepEqual($('.journal-title a').map((_,a)=>$(a).attr('href')).get(), ['/post/9001','/post/5934','/post/5927']);
  assert.equal($('.journal-front-grid.with-support').length,0);
  assert.equal($('.journal-front .journal-title').text(),'اختبار عرض دون صورة');
});

test('Journal opt-in scope preserves original V2.1 code and does not ship toolkit dependencies',()=>{
  const page=readFileSync('src/app/page.tsx','utf8');
  const layout=readFileSync('src/app/layout.tsx','utf8');
  const css=readFileSync('src/app/journal.css','utf8');
  assert.match(page,/process\.env\.SAS_WEB_DESIGN !== 'legacy'/);
  assert.match(page,/className="home-portal"/);
  assert.match(layout,/process\.env\.SAS_WEB_DESIGN === 'legacy'/);
  assert.match(css,/@media \(max-width: 560px\)/);
  assert.match(css,/@media \(max-width: 350px\)/);
  assert.doesNotMatch(css,/backdrop-filter|@keyframes|animation:|scroll-snap/);
  const pkg=JSON.parse(readFileSync('package.json','utf8'));
  assert.ok(!Object.keys(pkg.dependencies).some(x=>/astryx|hairline|21st|stylex/.test(x)));
});

test('Art direction groups selections, research, analysis, opinions and paired streams in one reading order', () => {
  // Exercise all layout tracks and sparse data states without making public content.
  const make = (id:number, category:number) => ({
    ...study, id, path:'/post/'+id, categoryIds:[category],
    publishedAt:'2026-12-27T12:00:00', excerpt:'مقتطف لاختبار التوزيع التحريري في الصفحة.',
  });
  const sources = new Map([
    ['study-report' as const,[make(10001,15),make(10002,15),make(10003,15),make(10004,15)]],
    ['political-analysis' as const,[make(10005,14)]],
    ['economic-reading' as const,[make(10006,16),make(10007,16),make(10008,16)]],
    ['opinion' as const,[make(10009,11),make(10010,11),make(10011,11),make(10012,11)]],
    ['international-press' as const,[make(10013,9),make(10014,9),make(10015,9),make(10016,9)]],
    ['news' as const,[make(10017,4),make(10018,4),make(10019,4),make(10020,4)]],
  ]);
  const plan=planHomePortal(sources);
  const $=load(renderToStaticMarkup(createElement(JournalDesk,{plan})));
  assert.deepEqual($('.journal-desk section').map((_,el)=>$(el).attr('aria-labelledby')).get(),[
    'home-spotlight','home-study-report','home-political-analysis','home-opinion',
    'home-economic-reading','home-international-press','home-news',
  ]);
  assert.equal($('.journal-front-grid > .journal-article--feature').length,1);
  assert.equal($('.journal-front-grid > .journal-selection > article').length,2);
  assert.equal($('.journal-article--feature > .journal-feature-summary').length,1);
  assert.equal($('.journal-article--feature > .journal-media [data-media-kind="paper"]').length,1);
  assert.equal($('.journal-market-world[data-columns="2"] > section').length,2);
  assert.equal($('.journal-section--opinion .journal-media').length,0);
  const paths=$('.journal-title a').map((_,el)=>$(el).attr('href')).get();
  const expected=[...plan.spotlight.map(x=>x.article.path),...plan.sections.flatMap(x=>x.items.map(a=>a.path))];
  assert.equal(paths.length,new Set(paths).size);
  assert.deepEqual([...paths].sort(),[...expected].sort());
});

test('Art direction retains a single available monitoring stream and media without an excerpt', () => {
  const lead={...study, id:9002, path:'/post/9002', excerpt:''};
  const economy={...news,id:9003,path:'/post/9003',categoryIds:[16]};
  const base=planHomePortal(new Map([['economic-reading',[economy]]]));
  const plan={...base,spotlight:[{key:'study-report' as const,article:lead}]};
  const $=load(renderToStaticMarkup(createElement(JournalDesk,{plan})));
  assert.equal($('.journal-front .has-media:not(.has-summary)').length,1);
  assert.equal($('.journal-feature-summary').length,0);
  assert.equal($('.journal-media [data-media-kind="paper"]').length,1);
  assert.equal($('.journal-market-world[data-columns="1"] > section').length,1);
  assert.equal($('.journal-section--opinion,.journal-section--international-press').length,0);
});
