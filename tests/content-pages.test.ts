import test from 'node:test';
import assert from 'node:assert/strict';
import { articlePresentation,categoryFilter,categoryPath,pageHref,paginationWindow,relatedCategory,relatedItems,sectionForArticle } from '../src/lib/content-pages';
import { getSection } from '../src/lib/sections';
import { normalizePost } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';
import study from './fixtures/post-5934.json';
import news from './fixtures/post-5927.json';
const normalize=(data:unknown)=>normalizePost(postSchema.parse(data),'https://www.sas-media.net');

test('study document view is triggered by an actual PDF, not a category or title',()=>{
  const research=normalize(study),report=normalize(news);
  assert.equal(articlePresentation(research),'document');
  assert.equal(articlePresentation(report),'article');
  assert.equal(articlePresentation({...research,documents:[]}), 'article');
  assert.equal(relatedCategory(research),10);
  assert.equal(relatedCategory(report),5);
  assert.equal(sectionForArticle(research.categoryIds)?.slug,'reports');
});

test('related items never include requested material, duplicates or unrequested items',()=>{
  assert.deepEqual(relatedItems([{id:4},{id:5},{id:5},{id:7},{id:8},{id:9}],4).map(item=>item.id),[5,7,8]);
});

test('category selection is validated against live category IDs',()=>{
  const cats=[{id:4,name:'حضرموت',slug:'hadhramout',parent:0,count:10}];
  assert.equal(categoryFilter('4',cats),4);
  assert.equal(categoryFilter('99',cats),undefined);
  assert.equal(categoryFilter(['4'],cats),undefined);
  assert.equal(categoryFilter('4abc',cats),undefined);
});

test('pagination preserves query and category and generates only existing pages',()=>{
  const path=pageHref('/search',2,{q:'حضرموت',category:'4'});
  const url=new URL(path,'https://example.test');
  assert.equal(url.searchParams.get('q'),'حضرموت');
  assert.equal(url.searchParams.get('category'),'4');
  assert.equal(url.searchParams.get('page'),'2');
  assert.equal(pageHref('/archive',1),'/archive');
  assert.deepEqual(paginationWindow(5,10),[1,'gap',4,5,6,'gap',10]);
  assert.deepEqual(paginationWindow(1,3),[1,2,3]);
  assert.deepEqual(paginationWindow(1,1),[]);
});

test('legacy sections keep established WordPress category IDs and paths',()=>{
  assert.deepEqual(getSection('local-sport-2')?.categoryIds,[7]);
  assert.deepEqual(getSection('reports')?.categoryIds,[10,15]);
  assert.equal(categoryPath('hadhramout'),'/post/category/hadhramout');
});
