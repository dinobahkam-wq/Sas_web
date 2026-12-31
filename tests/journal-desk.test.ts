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
