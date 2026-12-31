import test from 'node:test';
import assert from 'node:assert/strict';
import { loadHomePortal } from '../src/lib/home-source';
import { normalizePost } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';
import { WordPressError } from '../src/lib/wordpress/client';
import studyFixture from './fixtures/post-5934.json';
import newsFixture from './fixtures/post-5927.json';
import preview from '../src/lib/wordpress/journal-preview.json';
import { portalKeys } from '../src/lib/home-portal';
import { editorialProducts } from '../src/lib/editorial-products';
const origin='https://www.sas-media.net';
const study=normalizePost(postSchema.parse(studyFixture),origin);
const news=normalizePost(postSchema.parse(newsFixture),origin);

test('homepage retains actual successes and records exact failing products',async()=>{
 const result=await loadHomePortal(async opts=>{
   if(opts.categoryIds?.includes(14))throw new WordPressError(200,'Invalid JSON','invalid_json');
   if(opts.categoryIds?.includes(10))return {items:[study]};
   if(opts.categoryIds?.includes(5))return {items:[news]};
   return {items:[]};
 });
 assert.deepEqual(result.failed,['political-analysis']);
 assert.equal(result.plan.sections.find(s=>s.key==='study-report')?.items[0]?.id,5934);
 assert.equal(result.plan.sections.find(s=>s.key==='news')?.items[0]?.id,5927);
 assert.equal(result.plan.sections.find(s=>s.key==='political-analysis')?.items.length,0);
});
test('all products failing is not treated as empty published content',async()=>{
 await assert.rejects(()=>loadHomePortal(async()=>{throw new WordPressError(200,'Invalid JSON','invalid_json');}), (e:unknown)=>e instanceof WordPressError&&e.code==='invalid_json');
});
test('dev preview has unique public post data, valid categories and no raw bodies or account information',()=>{
 const items=[...preview.spotlight.map(s=>({key:s.key,article:s.article})),...preview.sections.flatMap(s=>s.items.map(article=>({key:s.key,article})))];
 assert.equal(items.length,20);
 assert.equal(new Set(items.map(s=>s.article.id)).size,items.length);
 assert.deepEqual(preview.sections.map(s=>s.key),[...portalKeys]);
 for(const {key,article} of items){
   assert.ok(portalKeys.includes(key as typeof portalKeys[number]));
   assert.ok(article.categoryIds.some(id=>editorialProducts[key as typeof portalKeys[number]].categoryIds.includes(id)));
   assert.deepEqual(Object.keys(article).sort(),['categoryIds','excerpt','id','image','publishedAt','sourceByline','title']);
   assert.ok(article.excerpt.length<=280);
   if(article.image){ assert.equal(new URL(article.image.url).protocol,'https:'); assert.equal(new URL(article.image.cardUrl).protocol,'https:'); }
 }
});
