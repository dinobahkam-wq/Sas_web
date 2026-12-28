import { sections, type Section } from './sections';
import type { Article } from './wordpress/normalize';
import type { WpCategory } from './wordpress/schema';

export const categoryPath = (slug: string) => '/post/category/' + encodeURIComponent(slug);

export function sectionForArticle(categoryIds: readonly number[]): Section | undefined {
  return sections.find(section => section.categoryIds.some(id => categoryIds.includes(id)));
}

// A PDF is evidence of a document, not proof of its editorial type or author.
export function articlePresentation(article: Pick<Article,'documents'>): 'document' | 'article' {
  return article.documents.length > 0 ? 'document' : 'article';
}
export function relatedCategory(article: Pick<Article,'categoryIds'>): number | undefined {
  const section = sectionForArticle(article.categoryIds);
  return section?.categoryIds.find(id => article.categoryIds.includes(id)) ?? article.categoryIds.find(id => id !== 1);
}
export function relatedItems<T extends {id:number}>(items: readonly T[], articleId:number, limit=3): T[] {
  const seen=new Set([articleId]);
  return items.filter(item=>{
    if(seen.has(item.id))return false;
    seen.add(item.id);return true;
  }).slice(0,limit);
}
export function categoryFilter(raw: string | string[] | undefined, categories: readonly WpCategory[]): number | undefined {
  if(typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw))return undefined;
  const id=Number(raw);
  return categories.some(category=>category.id===id) ? id : undefined;
}
export function pageHref(path: string, page: number, filters: Record<string,string|undefined> = {}) {
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(filters))if(value&&key!=='page')params.set(key,value);
  if(page>1)params.set('page',String(page));
  return path+(params.size?'?'+params.toString():'');
}
export function paginationWindow(current:number,total:number): (number|'gap')[] {
  if(total<2)return [];
  const numbers=[...new Set([1,total,current-1,current,current+1])].filter(n=>n>=1&&n<=total).sort((a,b)=>a-b);
  const result:(number|'gap')[]=[];
  for(let i=0;i<numbers.length;i++){
    if(i>0&&numbers[i]-numbers[i-1]===2)result.push(numbers[i]-1);
    else if(i>0&&numbers[i]-numbers[i-1]>2)result.push('gap');
    result.push(numbers[i]);
  }
  return result;
}
