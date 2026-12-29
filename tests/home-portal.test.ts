import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  assert.equal(result.directory.length,6);
});
test('scarce sections retain real posts and empty/unassigned categories are not fabricated',()=>{
  const common=item(1,[10,14]);
  const result=planHomePortal(sources([
    ['study-report',[common,item(2,[10])]],
    ['political-analysis',[common]],
    ['news',[item(3,[99])]],
  ]));
  assert.equal(result.directory.some(s=>s.key==='news'),false);
  assert.equal(result.sections.find(s=>s.key==='political-analysis')?.items[0]?.id,1);
  assert.equal(result.spotlight.some(x=>x.article.id===1),false);
  const ids=[...result.spotlight.map(x=>x.article.id),...result.sections.flatMap(s=>s.items.map(x=>x.id))];
  assert.equal(new Set(ids).size,ids.length);
});
test('identity photo is the original documented, locally hosted photograph',()=>{
  const image=readFileSync('public/brand/photography/shibam-1999.jpg');
  assert.equal(createHash('sha256').update(image).digest('hex'),'69b409803cc347389a30ec7fed646a999b039cc4b105fd84f2165f79edfe4e58');
  const component=readFileSync('src/components/home-identity.tsx','utf8');
  assert.match(component,/commons\.wikimedia\.org\/wiki\/File:Shibam_Wadi_Hadhramaut_Yemen\.jpg/);
  assert.match(component,/creativecommons\.org\/licenses\/by-sa\/3\.0\//);
});
