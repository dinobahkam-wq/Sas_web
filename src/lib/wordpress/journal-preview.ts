import 'server-only';
import snapshot from './journal-preview.json';
import { portalSections, type PortalKey, type planHomePortal } from '../home-portal';
import type { Article } from './normalize';

type PreviewArticle = typeof snapshot.spotlight[number]['article'];
const article = (a:PreviewArticle):Article => ({
  id:a.id,slug:String(a.id),path:'/post/'+a.id,originalLink:null,title:a.title,excerpt:a.excerpt,
  bodyHtml:'',publishedAt:a.publishedAt,modifiedAt:null,categoryIds:a.categoryIds,tagIds:[],
  authorId:null,publisher:null,sourceByline:a.sourceByline,featuredMediaId:null,image:a.image,documents:[],
});

/** Explicit, dev-only layout fixture; not a fallback or alternate content CMS. */
export function getJournalPreview(): {capturedAt:string;plan:ReturnType<typeof planHomePortal>} {
  if(process.env.NODE_ENV!=='development')throw Error('Journal preview is development-only');
  return {capturedAt:snapshot.capturedAt,plan:{
    spotlight:snapshot.spotlight.map(({key,article:a})=>({key:key as PortalKey,article:article(a)})),
    sections:portalSections.map(section=>({...section,items:(snapshot.sections.find(s=>s.key===section.key)?.items??[]).map(article)})),
  }};
}
