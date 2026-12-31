import { editorialProducts } from './editorial-products';
import { planHomePortal, portalKeys } from './home-portal';
import type { ListOptions } from './wordpress/client';
import type { Article } from './wordpress/normalize';

/** Request each existing product independently; one upstream failure must
 * not erase all other published material or silently look like zero posts. */
export async function loadHomePortal(listPosts: (options: ListOptions) => Promise<{items: Article[]}>) {
  const results = await Promise.allSettled(portalKeys.map(key =>
    listPosts({categoryIds:editorialProducts[key].categoryIds,perPage:key==='news'?10:6})));
  const sources = new Map(portalKeys.flatMap((key, index) => {
    const result=results[index];
    return result.status==='fulfilled' ? [[key,result.value.items] as const] : [];
  }));
  const failed = portalKeys.filter((_, index) => results[index].status==='rejected');
  if(failed.length===portalKeys.length){
    const result=results[0];
    throw result.status==='rejected' ? result.reason : new Error('WordPress unavailable');
  }
  return {plan:planHomePortal(sources),failed};
}
