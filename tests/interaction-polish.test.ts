import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import bezier from 'bezier-easing';
import { cssCurve, polishCurves, polishedMotion, motion } from '../src/lib/motion';
import { polishedExperienceEnabled } from '../src/lib/editorial-experience';
import { ReadingNavigator } from '../src/components/reading-navigator';

test('selected Bézier curves are monotone, bounded, and identical in CSS and WAAPI',()=>{
  const css=readFileSync('src/app/interaction-polish.css','utf8');
  const names={enter:'--sas-motion-ease',respond:'--sas-polish-response',settle:'--sas-polish-settle'};
  for(const [name,curve] of Object.entries(polishCurves)){
    const easing=bezier(curve[0],curve[1],curve[2],curve[3]);
    assert.equal(easing(0),0); assert.equal(easing(1),1);
    let previous=0;
    for(let i=1;i<=100;i++){
      const sample=easing(i/100);
      assert.ok(sample>=previous-1e-8&&sample<=1+1e-8&&sample>=0,name);
      previous=sample;
    }
    const match=css.match(new RegExp(names[name as keyof typeof names]+':\\s*cubic-bezier\\(([^)]+)\\)'));
    assert.deepEqual(match?.[1].split(',').map(Number),[...curve]);
  }
  // The entry curve completes the majority of movement early without overshoot.
  assert.ok(bezier(...polishCurves.enter)(0.5)>0.8);
  assert.equal(polishedMotion.easing,cssCurve(polishCurves.enter));
  assert.ok(polishedMotion.revealDuration<motion.revealDuration);
  assert.ok(polishedMotion.revealOpacity>motion.revealOpacity);
  assert.ok(polishedMotion.pageOpacity>motion.pageOpacity);
});
test('rollback preserves all prior modes and the default is the new scoped polish',()=>{
  assert.equal(polishedExperienceEnabled('experience-v1'),false);
  assert.equal(polishedExperienceEnabled('journal-v1'),false);
  assert.equal(polishedExperienceEnabled('legacy'),false);
  assert.equal(polishedExperienceEnabled('polish-v1','classic'),false);
  assert.equal(polishedExperienceEnabled('polish-v1','enabled'),true);
});
test('server reading navigator exposes real anchors, no fake content or duplicate progressbar',()=>{
  const withContents=load(renderToStaticMarkup(createElement(ReadingNavigator,{hasContents:true})));
  assert.equal(withContents('nav[aria-label="أدوات القراءة"]').length,1);
  assert.equal(withContents('a[href="#sas-article-title"]').length,1);
  assert.equal(withContents('a[href="#sas-article-contents"]').length,1);
  assert.equal(withContents('.reading-gauge[aria-hidden="true"]').length,1);
  assert.equal(withContents('.reading-gauge[data-ready]').length,0);
  assert.equal(withContents('[role="progressbar"]').length,0);
  const without=load(renderToStaticMarkup(createElement(ReadingNavigator,{hasContents:false})));
  assert.equal(without('a[href="#sas-article-contents"]').length,0);
  assert.equal(without('a').length,1);
});
test('polish is finite, touch-safe, and does not load the calibration package into runtime',()=>{
  const css=readFileSync('src/app/interaction-polish.css','utf8');
  const manifest=JSON.parse(readFileSync('package.json','utf8'));
  assert.equal(manifest.dependencies['bezier-easing'],undefined);
  assert.equal(manifest.devDependencies['bezier-easing'],'3.2.0');
  assert.match(css,/prefers-reduced-motion: no-preference/);
  assert.match(css,/hover: hover.*pointer: fine/);
  assert.match(css,/position: sticky/);
  assert.doesNotMatch(css,/infinite|backdrop-filter|filter:\s*blur/);
});
