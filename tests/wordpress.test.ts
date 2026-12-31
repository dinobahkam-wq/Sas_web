import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePost,plainText,decodeSlug,safeUrl,wordpressUtc } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';
import { createWordPressClient, WordPressError } from '../src/lib/wordpress/client';
import { safePage } from '../src/lib/format';
import study from './fixtures/post-5934.json';
import news from './fixtures/post-5927.json';
const origin='https://www.sas-media.net';
const base=origin+'/wp-json/wp/v2';
const normalize=(data:unknown)=>normalizePost(postSchema.parse(data),origin);
const json=(data:unknown,headers:HeadersInit={},status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json',...headers}});
test('real study 5934: stable path, portrait cover, PDF and two categories',()=>{
 const a=normalize(study);assert.equal(a.path,'/post/5934');assert.equal(a.originalLink,origin+'/post/5934');
 assert.deepEqual(a.categoryIds,[14,10]);assert.ok(a.image?.width&&a.image.height&&a.image.height>a.image.width);
 assert.equal(a.documents.length,1);assert.match(a.documents[0].url,/\.pdf$/i);assert.match(a.bodyHtml,/التفويض/);
});
test('real news 5927: remove the matching featured figure but retain article text',()=>{
 const a=normalize(news);assert.equal(a.path,'/post/5927');assert.equal(a.image?.width,1080);
 assert.doesNotMatch(a.bodyHtml,/wp-block-post-featured-image/);assert.match(a.bodyHtml,/وزير التعليم العالي/);
});
test('sanitize untrusted markup, remove scripts and event handlers, resolve safe links',()=>{
 const a=normalize({id:42,title:{rendered:'عنوان &amp; نص'},content:{rendered:'<script>alert(1)</script><p onclick="bad()">آمن <a href="javascript:alert(1)">bad</a><a href="/docs/a.pdf">PDF</a><img src="data:image/svg+xml,x" onerror="bad()"><img src="/wp-content/pic.jpg" onerror="bad()"></p>'}});
 assert.equal(a.title,'عنوان & نص');assert.doesNotMatch(a.bodyHtml,/alert|onclick|onerror|javascript:|data:image/);
 assert.match(a.bodyHtml,/https:\/\/www\.sas-media\.net\/wp-content\/pic\.jpg/);assert.equal(a.documents[0].url,origin+'/docs/a.pdf');
 assert.equal(a.image,null);
});
test('do not remove an unrelated inline image',()=>{
 const a=normalize({...news,content:{rendered:'<figure class="wp-block-image"><img src="'+news._embedded['wp:featuredmedia'][0].source_url+'"></figure>'}});
 assert.match(a.bodyHtml,/wp-block-image/);
});
test('plain text, encoded slugs, date parsing and safe pagination',()=>{
 assert.equal(plainText('<b>أخبار</b> &amp; دراسات<script>bad()</script>'),'أخبار & دراسات');
 assert.equal(decodeSlug('%d8%b3%d8%a7%d8%b3'),'ساس');assert.equal(decodeSlug('%invalid'),'%invalid');
 assert.equal(wordpressUtc('2026-12-28T12:00:00'),'2026-12-28T12:00:00.000Z');assert.equal(wordpressUtc('bad'),null);
 assert.equal(safePage('2'),2);assert.equal(safePage('-2'),1);assert.equal(safePage(['2']),1);
 assert.equal(safeUrl('javascript:alert(1)',origin),null);assert.equal(safeUrl('//bad.example/x',origin),null);
});
test('list fetch is GET-only, uses embedded data and reads pagination headers',async()=>{
 const client=createWordPressClient({base,origin,fetcher:async(input,init)=>{
 const url=new URL(String(input));assert.equal(url.pathname,'/wp-json/wp/v2/posts');assert.equal(url.searchParams.get('categories'),'10,14');assert.equal(url.searchParams.get('page'),'2');assert.equal(url.searchParams.get('search'),'اليمن');assert.match(url.searchParams.get('_embed')||'',/wp:featuredmedia/);assert.equal(init?.method,'GET');assert.equal(init?.cache,'no-store');
 return json([study],{'X-WP-Total':'31','X-WP-TotalPages':'3'});
 }});
 const result=await client.listPosts({categoryIds:[10,14,10],page:2,search:' اليمن '});assert.equal(result.items[0].id,5934);assert.equal(result.total,31);assert.equal(result.totalPages,3);
});
test('media lookup fallback for a missing embed and missing pagination headers',async()=>{
 let requests=0;
 const client=createWordPressClient({base,origin,fetcher:async input=>{
 requests++;const url=new URL(String(input));
 return url.pathname.endsWith('/media/5928')?json(news._embedded['wp:featuredmedia'][0]):json([{...news,_embedded:{},jetpack_featured_media_url:''}]);
 }});
 const result=await client.listPosts();assert.equal(requests,2);assert.equal(result.items[0].image?.width,1080);assert.equal(result.total,null);
});
test('single post 404 is missing, server error is not an empty result',async()=>{
 const missing=createWordPressClient({base,origin,fetcher:async()=>json({code:'rest_post_invalid_id'},{},404)});
 assert.equal(await missing.getPost(999999),null);
 const error=createWordPressClient({base,origin,fetcher:async()=>json({code:'unavailable'},{},503)});
 await assert.rejects(()=>error.listPosts(),(e:unknown)=>e instanceof WordPressError&&e.status===503);
 await assert.rejects(()=>error.listPosts({perPage:101}),/Invalid perPage/);
});
test('category pagination is preserved',async()=>{
 const client=createWordPressClient({base,origin,fetcher:async input=>{
 const url=new URL(String(input)),page=Number(url.searchParams.get('page'));
 return json([{id:page,name:'قسم',slug:'c'+page,count:1,parent:0}],{'X-WP-TotalPages':'2'});
 }});
 assert.deepEqual((await client.listCategories()).map(c=>c.id),[1,2]);
});

test('HTTP 200 with HTML is retried once without cache, then parses actual JSON',async()=>{
 let requests=0;
 const client=createWordPressClient({base,origin,fetcher:async(_input,init)=>{
   requests++;
   if(requests===1)return new Response('<html>upstream temporary error</html>',{status:200,headers:{'Content-Type':'text/html'}});
   assert.equal(init?.cache,'no-store');
   return json([study]);
 }});
 assert.equal((await client.listPosts()).items[0].id,5934);
 assert.equal(requests,2);
});
test('repeated HTTP 200 non-JSON stays an explicit failure; never loops or pretends empty',async()=>{
 let requests=0;
 const client=createWordPressClient({base,origin,fetcher:async()=>{requests++;return new Response('not JSON',{status:200});}});
 await assert.rejects(()=>client.listPosts(),(e:unknown)=>e instanceof WordPressError&&e.status===200&&e.code==='invalid_json');
 assert.equal(requests,2);
});
