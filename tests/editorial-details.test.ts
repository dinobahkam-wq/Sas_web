import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { westernDigits,formatDate,formatNumber } from '../src/lib/format';
import { withWesternHtmlDigits } from '../src/lib/display-html';
import { categoryTone,productIcons,sasFacebookUrl,sectionIcon } from '../src/lib/editorial-identity';
import { categoryIdFor,categoryLabelFor } from '../src/lib/editorial-products';
import { portalKeys } from '../src/lib/home-portal';

test('Arabic dates and numbers use Western digits without losing Aden timezone',()=>{
  assert.equal(formatDate('2026-12-28T22:00:00Z'),'29 ديسمبر 2026');
  assert.equal(formatDate(null),'');
  assert.equal(formatNumber(1658),'1,658');
  assert.equal(westernDigits('٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹'),'0123456789 0123456789');
  assert.equal(westernDigits('31 أغسطس 2026'),'31 أغسطس 2026');
});

test('rendered text digits are converted but rich HTML attributes and literal code/URLs are untouched',()=>{
  const original='<p>٢٩ <strong>۲۰۲۶</strong> <a href="https://example.org/١">الوثيقة ١</a> https://example.org/٢</p><code>٠١</code><pre>۳۴</pre>';
  const $=load(withWesternHtmlDigits(original),{},false);
  assert.equal($('p strong').text(),'2026');
  assert.equal($('a').text(),'الوثيقة 1');
  assert.equal($('a').attr('href'),'https://example.org/١');
  assert.match($('p').text(),/^29 .*https:\/\/example.org\/٢$/);
  assert.equal($('code').text(),'٠١');
  assert.equal($('pre').text(),'۳۴');
  assert.ok(original.includes('٢٩'));
  assert.equal(withWesternHtmlDigits('<p>123</p>'),'<p>123</p>');
});

test('tone and label share the exact assigned category even in mixed spotlight',()=>{
  const cases:[number[],number[],string,string][]=[
    [[10,14],[14],'political-analysis','تحليلات سياسية'],
    [[4,10],[10,15],'study-report','تقارير ودراسات'],
    [[16],[],'economic-reading','قراءات اقتصادية'],
    [[11],[],'opinion','مقالات وآراء'],
    [[9],[],'international-press','الصحافة الدولية'],
    [[5],[],'news','أخبار محلية'],
  ];
  for(const [actual,preferred,tone,label] of cases){
    assert.equal(categoryTone(categoryIdFor(actual,preferred)),tone);
    assert.equal(categoryLabelFor(actual,preferred),label);
  }
  assert.equal(categoryTone(categoryIdFor([99])),'neutral');
  assert.equal(categoryTone(categoryIdFor([19])),'economic-reading');
  assert.equal(new Set(portalKeys.map(key=>productIcons[key])).size,portalKeys.length);
  assert.equal(sectionIcon([10,15]),'research');
  assert.equal(sasFacebookUrl,'https://www.facebook.com/share/1Ef2xXRhoG/');
});

test('article title highlights clone inline fragments and the original slogan replays with a visibility observer',()=>{
  const css=readFileSync('src/app/globals.css','utf8');
  assert.match(css,/\.title-ink\s*\{[^}]*display:\s*inline;[^}]*box-decoration-break:\s*clone;/);
  assert.match(css,/\.card-title, \.article-title\s*\{[^}]*font-weight:\s*500;/);
  const reveal=readFileSync('src/components/slogan-reveal.tsx','utf8');
  assert.match(reveal,/new IntersectionObserver/);
  assert.match(reveal,/!entry\.isIntersecting\)heading\.removeAttribute/);
  assert.match(reveal,/intersectionRatio>=\.35/);
  assert.match(css,/prefers-reduced-motion: no-preference/);
  assert.match(css,/\[data-reveal="active"\] \.regional-slogan-segment/);
});
