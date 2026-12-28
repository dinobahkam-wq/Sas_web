import test from 'node:test';
import assert from 'node:assert/strict';
import { createWordPressClient } from '../src/lib/wordpress/client';
const client=createWordPressClient({base:process.env.WP_API_BASE||'https://www.sas-media.net/wp-json/wp/v2',origin:process.env.WP_PUBLIC_ORIGIN||'https://www.sas-media.net',revalidateSeconds:0,timeoutMs:30000});
test('public API: actual study, news, categories, pagination, search',async()=>{
 const [study,news,categories,latest,search]=await Promise.all([client.getPost(5934),client.getPost(5927),client.listCategories(),client.listPosts({perPage:3}),client.listPosts({search:'حضرموت',perPage:2})]);
 assert.equal(study?.id,5934);assert.ok(study?.documents.length);assert.equal(news?.id,5927);assert.ok(news?.image);
 assert.ok(categories.some(c=>c.id===10));assert.ok(categories.some(c=>c.id===14));assert.ok(latest.items.length);assert.ok((latest.total??0)>0);assert.ok(search.items.length);
 console.log(JSON.stringify({study:study.id,news:news.id,categories:categories.length,total:latest.total,searchResults:search.total}));
});
