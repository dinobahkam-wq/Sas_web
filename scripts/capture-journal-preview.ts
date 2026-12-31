/* Captures only the public, normalized homepage selection for local design.
 * Never save raw responses, post bodies, account IDs or credentials. */
import { writeFileSync } from 'node:fs';
import { createWordPressClient } from '../src/lib/wordpress/client';
import { planHomePortal, portalKeys } from '../src/lib/home-portal';
import { editorialProducts, summaryForCard } from '../src/lib/editorial-products';
import type { Article } from '../src/lib/wordpress/normalize';

async function main(){
const client = createWordPressClient({base:'https://www.sas-media.net/wp-json/wp/v2',origin:'https://www.sas-media.net',revalidateSeconds:0,timeoutMs:20000});
const sources = await Promise.all(portalKeys.map(async key => [key,(await client.listPosts({categoryIds:editorialProducts[key].categoryIds,perPage:key==='news'?10:6})).items] as const));
const plan = planHomePortal(new Map(sources));
const minimal = (a:Article) => ({id:a.id,title:a.title,excerpt:summaryForCard(a.excerpt,280),publishedAt:a.publishedAt,categoryIds:a.categoryIds,sourceByline:a.sourceByline??null,image:a.image ? {...a.image,variants:[]} : null});
const snapshot={capturedAt:new Date().toISOString(),spotlight:plan.spotlight.map(({key,article})=>({key,article:minimal(article)})),sections:plan.sections.map(({key,items})=>({key,items:items.map(minimal)}))};
if (snapshot.spotlight.length===0 || snapshot.sections.some(s=>s.items.length===0)) throw Error('Refusing incomplete design preview capture');
const ids=[...snapshot.spotlight.map(s=>s.article.id),...snapshot.sections.flatMap(s=>s.items.map(a=>a.id))];
if (ids.length!==new Set(ids).size) throw Error('Duplicate source material');
writeFileSync('src/lib/wordpress/journal-preview.json',JSON.stringify(snapshot,null,2)+'\n');
console.log('Captured',ids.length,'distinct published homepage items at',snapshot.capturedAt);
}
void main().catch(error=>{ console.error(error); process.exitCode=1; });
