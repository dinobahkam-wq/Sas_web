import { editorialProducts, type EditorialProductKey } from './editorial-products';
import type { Article } from './wordpress/normalize';

export const portalKeys = [
  'study-report', 'political-analysis', 'economic-reading', 'opinion', 'international-press', 'news',
] as const satisfies readonly EditorialProductKey[];
export type PortalKey = typeof portalKeys[number];
export type PortalSources = ReadonlyMap<PortalKey, readonly Article[]>;

export const portalSections = portalKeys.map(key=>({
  key,
  spec: editorialProducts[key],
  id: 'home-'+key,
  limit: key==='news'?4:3,
}));

type Picked = {key:PortalKey; article:Article};
const spotlightGroups:readonly (readonly PortalKey[])[] = [
  ['study-report','political-analysis'],
  ['opinion','economic-reading','political-analysis'],
  ['international-press','news'],
];

function newestFirst(a:Picked,b:Picked){
  return (b.article.publishedAt||'').localeCompare(a.article.publishedAt||'') || b.article.id-a.article.id;
}

/** Use only actual category assignments. No invented or repeated articles. Reserve sparse sections. */
export function planHomePortal(sources:PortalSources){
  const available = new Map(portalSections.map(({key,spec})=>[key,
    (sources.get(key)||[]).filter(article=>article.categoryIds.some(id=>spec.categoryIds.includes(id)))
  ] as const));
  const itemsFor=(key:PortalKey)=>available.get(key)||[];
  const seen=new Set<number>();
  const spotlight:Picked[]=[];
  for(const group of spotlightGroups){
    const pool=group.flatMap(key=>itemsFor(key).map(article=>({key,article}))).sort(newestFirst);
    const next=pool.find(({article})=>!seen.has(article.id) && portalKeys.every(key=>
      !itemsFor(key).some(item=>item.id===article.id) ||
      itemsFor(key).some(item=>item.id!==article.id&&!seen.has(item.id))
    ));
    if(next){spotlight.push(next);seen.add(next.article.id);}
  }

  const picks=new Map<PortalKey,Article[]>(portalKeys.map(key=>[key,[]]));
  const pick=(key:PortalKey,limit:number)=>{
    for(const article of itemsFor(key)){
      const chosen=picks.get(key)!;
      if(chosen.length>=limit)break;
      if(seen.has(article.id))continue;
      seen.add(article.id);chosen.push(article);
    }
  };
  // Give scarce sections a chance before filling the others.
  const sparseFirst=[...portalKeys].sort((a,b)=>itemsFor(a).length-itemsFor(b).length);
  for(const key of sparseFirst)pick(key,1);
  for(const {key,limit} of portalSections)pick(key,limit);
  return {
    spotlight,
    sections: portalSections.map(section=>({...section,items:picks.get(section.key)!})),
    directory: portalSections.filter(({key})=>itemsFor(key).length>0),
  };
}
