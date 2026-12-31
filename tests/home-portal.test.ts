import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { bounds,countries,project,clipRing,clipBoundary,penRibbon,inkOrbit,width,height } from '../src/lib/geography/regional-map';
import { planHomePortal, type PortalKey, type PortalSources } from '../src/lib/home-portal';
import type { Article } from '../src/lib/wordpress/normalize';

function item(id:number,categoryIds:number[]):Article {
  return {id,categoryIds,path:'/post/'+id,slug:String(id),originalLink:null,title:'Actual fixture '+id,excerpt:'',bodyHtml:'',publishedAt:'2026-12-29T00:00:00Z',modifiedAt:null,tagIds:[],authorId:null,publisher:null,featuredMediaId:null,image:null,documents:[]};
}
const sources=(pairs:[PortalKey,Article[]][]):PortalSources=>new Map(pairs);
test('spotlight spans research, thought and developments without duplicate content',()=>{
  const result=planHomePortal(sources([
    ['study-report',[item(10,[10]),item(9,[10])]],
    ['political-analysis',[item(8,[14,10])]],
    ['economic-reading',[item(7,[16]),item(6,[16])]],
    ['opinion',[item(12,[11]),item(11,[11])]],
    ['international-press',[item(4,[9]),item(3,[9])]],
    ['news',[item(20,[4]),item(19,[4])]],
  ]));
  assert.equal(result.spotlight.length,3);
  assert.deepEqual(result.spotlight.map(x=>x.key),['study-report','opinion','news']);
  assert.equal(result.sections.filter(s=>s.items.length).length,6);
  const ids=[...result.spotlight.map(x=>x.article.id),...result.sections.flatMap(s=>s.items.map(x=>x.id))];
  assert.equal(new Set(ids).size,ids.length);
});
test('scarce sections retain real posts and empty/unassigned categories are not fabricated',()=>{
  const common=item(1,[10,14]);
  const result=planHomePortal(sources([
    ['study-report',[common,item(2,[10])]],
    ['political-analysis',[common]],
    ['news',[item(3,[99])]],
  ]));
  assert.equal(result.sections.find(s=>s.key==='news')?.items.length,0);
  assert.equal(result.sections.find(s=>s.key==='political-analysis')?.items[0]?.id,1);
  assert.equal(result.spotlight.some(x=>x.article.id===1),false);
  const ids=[...result.spotlight.map(x=>x.article.id),...result.sections.flatMap(s=>s.items.map(x=>x.id))];
  assert.equal(new Set(ids).size,ids.length);
});
test('regional map uses pinned Natural Earth data including Yemen islands and genuine boundaries',()=>{
  const data=JSON.parse(readFileSync('src/lib/geography/regional-map.json','utf8'));
  assert.equal(data.version,'5.1.1');
  assert.equal(data.license,'Public domain');
  assert.equal(data.archiveSha256,'5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139');
  for(const country of ['YEM','SAU','OMN','ARE','DJI','SOM','ETH','ERI'])assert.ok(countries.some(c=>c.code===country),country);
  const yemen=data.features.find((f:{code:string})=>f.code==='YEM');
  assert.ok(yemen.rings.some((ring:number[][])=>ring.some(([lon,lat])=>lon>53.5&&lon<55&&lat>12&&lat<13.5)), 'Socotra must appear');
  assert.ok(countries.find(c=>c.code==='YEM')!.rings>1);
  for(const item of countries){
    assert.doesNotMatch(item.path,/NaN|Infinity/);
    const points=[...item.path.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)];
    assert.ok(points.length>2);
    assert.ok(points.every(([,x,y])=>Number(x)>=0&&Number(x)<=width&&Number(y)>=0&&Number(y)<=height));
  }
  const [w,s,e,n]=bounds;
  const clipped=clipRing([[w-2,s-2],[e+2,s-2],[e+2,n+2],[w-2,n+2]]);
  assert.equal(clipped.length,4);
  assert.ok(clipped.every(([x,y])=>x>=w&&x<=e&&y>=s&&y<=n));
  assert.ok(project([48,16])[0]>width/3);
});
test('historic slogan uses the original Serif Display font and no photo credit or second navigation',()=>{
  const source=readFileSync('src/components/home-identity.tsx','utf8');
  assert.match(source,/مِن الخَبر،/);
  assert.match(source,/إِلى المعرِفَة/);
  assert.match(source,/thmanyah-serif-display-regular\.otf/);
  assert.doesNotMatch(source,/shibam|photo-credit|creativecommons/i);
  assert.doesNotMatch(readFileSync('src/app/page.tsx','utf8'),/portal-directory/);
  for(const [file,sha] of [
    ['thmanyah-serif-display-regular.otf','fb389ac88fa0a2d1041861ede02bbfb49438f15f'],
    ['free_no_change.txt','a0bbdacab075b97f8dadf793619d12ebfd029381'],
    ['link.url','456a1494c735c612941ec22772630e495e065a85']
  ]){
    const bytes=readFileSync('src/app/fonts/thmanyah-serif-display/'+file);
    assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha);
  }
});

test('paper map clips only real boundary segments and pen lifts taper to sharp points',()=>{
  const box:[number,number,number,number]=[0,0,10,10];
  const traces=clipBoundary([[-3,2],[4,2],[4,7],[-3,7]],box);
  assert.equal(traces.length,1);
  assert.deepEqual(traces[0],[[0,2],[4,2],[4,7],[0,7]]);
  assert.notDeepEqual(traces[0][0],traces[0].at(-1));
  // On a long, straight boundary the centreline is preserved and both
  // polygon endpoints converge exactly to the original pen axis.
  const ribbon=penRibbon([[0,0],[100,0]],4,30);
  const samples=[...ribbon.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(([,x,y])=>[+x,+y]);
  assert.deepEqual(samples[0],[0,0]);
  assert.deepEqual(samples.at(-1),[0,0]);
  assert.ok(samples.some(([x,y])=>x>30&&x<70&&Math.abs(y)>1.8));
  assert.ok(samples.filter(([x])=>x===100).every(([,y])=>y===0));
  assert.ok(countries.filter(f=>['YEM','SAU','OMN','ARE','SOM'].includes(f.code)).every(f=>f.inkPath&&!/NaN|Infinity/.test(f.inkPath)));
  assert.equal(inkOrbit([100,100],70,50,0,5,.7,2),inkOrbit([100,100],70,50,0,5,.7,2));
  const map=readFileSync('src/components/regional-identity-map.tsx','utf8');
  assert.doesNotMatch(map,/<circle|regional-map-grid|<filter|<mask/);
  assert.match(map,/inkOrbit/);
});
test('paper identity uses the site background and seven differentiated section textures',()=>{
  const css=readFileSync('src/app/globals.css','utf8');
  assert.match(css,/\.regional-identity\s*\{\s*background:\s*var\(--sas-bg\)/);
  for(const name of ['portal-spotlight','portal-section--study-report','portal-section--political-analysis','portal-section--economic-reading','portal-section--opinion','portal-section--international-press','portal-section--news']){
    const rule=css.match(new RegExp('\\.'+name+'\\s*\\{([^}]+)\\}'));
    assert.ok(rule,name);
    assert.match(rule[1],/--section-ink:/);
    assert.match(rule[1],/--section-pattern:/);
  }
  assert.match(css,/\.portal-content \.section-header \.section-title-group::before/);
});
