import { load } from 'cheerio';
import sanitizeHtml from 'sanitize-html';
import { explicitSourceByline, type SourceByline } from '../editorial-byline';
import { parseEmbeddedAuthor, parseEmbeddedMedia, type WpMedia, type WpPost } from './schema';

export type ArticleImage = { url: string; alt: string; width: number | null; height: number | null; cardUrl: string; variants: string[] };
export type Article = {
  id: number; slug: string; path: string; originalLink: string | null; title: string;
  excerpt: string; bodyHtml: string; publishedAt: string | null; modifiedAt: string | null;
  categoryIds: number[]; tagIds: number[]; authorId: number | null; publisher: string | null;
  sourceByline?: SourceByline | null;
  featuredMediaId: number | null; image: ArticleImage | null; documents: {url:string;label:string}[];
};
export function plainText(html: string): string {
  // Strip both markup and scripts/styles before decoding HTML entities.
  return load(sanitizeHtml(html,{allowedTags:[],allowedAttributes:{}}), {}, false).text().replace(/\s+/g,' ').trim();
}
export function decodeSlug(slug: string): string {
  try { return decodeURIComponent(slug); } catch { return slug; }
}
export function safeUrl(value: string | null | undefined, origin: string, kind: 'link'|'image' = 'link'): string | null {
  if (!value || !value.trim() || value.trim().startsWith('//')) return null;
  try {
    const url = new URL(value.trim(), origin);
    if (url.username || url.password) return null;
    if (kind === 'image') return url.protocol === 'https:' ? url.href : null;
    return ['https:','http:','mailto:','tel:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
export function wordpressUtc(gmt: string | null | undefined): string | null {
  if (!gmt || !/^\d{4}-\d{2}-\d{2}T/.test(gmt)) return null;
  const d = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(gmt) ? gmt : gmt+'Z');
  return Number.isNaN(d.valueOf()) ? null : d.toISOString();
}

function safeImage(post: WpPost, fallback: WpMedia | null, origin: string, title: string): ArticleImage | null {
  const embedded = parseEmbeddedMedia(post);
  const media = embedded?.source_url ? embedded : fallback;
  const url = safeUrl(media?.source_url,origin,'image') || safeUrl(post.jetpack_featured_media_url,origin,'image');
  if (!url) return null;
  const details = media?.media_details, sizes = details?.sizes || {};
  const available = Object.values(sizes).map(s=>({url:safeUrl(s.source_url,origin,'image'),width:s.width||0,height:s.height||0})).filter(s=>s.url);
  // WordPress can serve hard-cropped thumbnails. Only downsize using a variant
  // with the original ratio (allow normal integer-pixel rounding); otherwise
  // preserve the original, including when dimensions are missing.
  const width = details?.width, height = details?.height;
  const suitable = width && height ? available.filter(s=>s.width>=640 && s.height>0
    && Math.abs(s.width*height/width-s.height)<=1).sort((a,b)=>a.width-b.width)[0] : undefined;
  return {url,alt:plainText(media?.alt_text||'')||title,width:details?.width||null,height:details?.height||null,
    cardUrl:suitable?.url || url,variants:[...new Set([url,...available.flatMap(s=>s.url?[s.url]:[])])]};
}

function cleanArticle(html:string,origin:string,image:ArticleImage|null){
  const safe = sanitizeHtml(html,{
    allowedTags:['p','h2','h3','h4','h5','h6','div','span','blockquote','figure','figcaption','img','a','ul','ol','li','strong','b','em','i','u','s','hr','br','table','thead','tbody','tfoot','tr','th','td','caption','pre','code','sup','sub','dl','dt','dd'],
    allowedAttributes:{a:['href','title','rel'],img:['src','alt','width','height','loading','decoding'],figure:['class'],div:['class'],span:['class'],table:['class'],th:['scope','colspan','rowspan'],td:['colspan','rowspan'],ol:['start']},
    allowedClasses:{figure:['wp-block-post-featured-image','wp-block-image','wp-block-gallery','align*'],div:['wp-block-*','align*'],span:['*'],table:['wp-block-table']},
    allowedSchemes:['https','http','mailto','tel'], allowedSchemesByTag:{img:['https']},allowProtocolRelative:false,
    transformTags:{
      a:(tagName,attribs)=>{const href=safeUrl(attribs.href,origin);return {tagName,attribs:{...(href?{href}:{}),...(attribs.title?{title:attribs.title}:{}),rel:'noopener noreferrer'}}},
      img:(tagName,attribs)=>{const src=safeUrl(attribs.src,origin,'image');return {tagName,attribs:{...(src?{src}:{}),alt:attribs.alt||'',...(/^[1-9]\d{0,4}$/.test(attribs.width||'')?{width:attribs.width}:{}),...(/^[1-9]\d{0,4}$/.test(attribs.height||'')?{height:attribs.height}:{}),loading:'lazy',decoding:'async'}}}
    },
    exclusiveFilter: frame=>frame.tag==='img'&&!frame.attribs.src
  });
  const $ = load(safe,{},false);
  // Remove only a marked WordPress featured figure whose URL matches the chosen hero.
  if(image) $('figure.wp-block-post-featured-image').each((_i,figure)=>{
    const src=$(figure).find('img').first().attr('src');
    if(src && image.variants.includes(src)) $(figure).remove();
  });
  const documents:Article['documents']=[];
  $('a[href]').each((_i,node)=>{
    const url=$(node).attr('href');if(!url) return;
    try {const parsed=new URL(url);if(parsed.protocol==='https:'&& parsed.pathname.toLowerCase().endsWith('.pdf') && !documents.some(d=>d.url===url)) documents.push({url,label:$(node).text().trim()||'تحميل PDF'});}catch{/* Skip malformed links. */}
  });
  return {bodyHtml:$.html(),documents};
}
export function normalizePost(post:WpPost,origin:string,fallback:WpMedia|null=null):Article {
  const title=plainText(post.title.rendered)||'مادة بدون عنوان';
  const image=safeImage(post,fallback,origin,title);
  const {bodyHtml,documents}=cleanArticle(post.content?.rendered||'',origin,image);
  const originalLink=safeUrl(post.link,origin);
  return {id:post.id,slug:decodeSlug(post.slug),path:'/post/'+post.id,originalLink:originalLink?.startsWith('https://')?originalLink:null,title,
    excerpt:plainText(post.excerpt?.rendered||''),bodyHtml,publishedAt:wordpressUtc(post.date_gmt),modifiedAt:wordpressUtc(post.modified_gmt),
    categoryIds:post.categories,tagIds:post.tags,authorId:post.author||null,publisher:parseEmbeddedAuthor(post)?.name?plainText(parseEmbeddedAuthor(post)!.name!):null,
    sourceByline:post.categories.includes(11)?explicitSourceByline(bodyHtml)||explicitSourceByline(post.excerpt?.rendered||''):null,
    featuredMediaId:post.featured_media||null,image,documents};
}
