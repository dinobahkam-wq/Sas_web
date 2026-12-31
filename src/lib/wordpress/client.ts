import { z } from 'zod';
import { categorySchema, mediaSchema, parseEmbeddedMedia, postSchema, type WpPost, type WpCategory } from './schema';
import { normalizePost, safeUrl, type Article } from './normalize';

const EMBED='wp:featuredmedia,author,wp:term';
const LIST_FIELDS='id,date,date_gmt,modified_gmt,slug,status,type,link,title,excerpt,author,categories,tags,featured_media,sticky,format,jetpack_featured_media_url,_links,_embedded';
export type ListOptions={page?:number;perPage?:number;categoryIds?:readonly number[];search?:string};
export type ArticlePage={items:Article[];page:number;perPage:number;total:number|null;totalPages:number|null};
type FetchOptions=RequestInit&{next?:{revalidate:number;tags:string[]}};
type Config={base:string;origin:string;fetcher?:typeof fetch;timeoutMs?:number;revalidateSeconds?:number};
export class WordPressError extends Error {
  constructor(public status:number|null, message:string, public code?:string){super(message);this.name='WordPressError';}
}
function checkedInt(value:number,min:number,max:number,field:string):number {
  if(!Number.isSafeInteger(value)||value<min||value>max) throw new Error('Invalid '+field);return value;
}
function headerInt(headers:Headers,name:string):number|null {
  const value=headers.get(name);return value!==null&&/^\d+$/.test(value)&&Number.isSafeInteger(Number(value))?Number(value):null;
}
export function createWordPressClient(config:Config){
  const base=new URL(config.base.endsWith('/')?config.base:config.base+'/');
  const origin=new URL(config.origin);
  if(!['https:','http:'].includes(base.protocol)||base.username||base.password||base.search||base.hash) throw new Error('Invalid WordPress API base');
  if(!['https:','http:'].includes(origin.protocol)||origin.username||origin.password) throw new Error('Invalid WordPress origin');
  const fetcher=config.fetcher||fetch;
  const revalidate=config.revalidateSeconds??300;
  async function request(path:string,params:Record<string,string>,fresh=false){
    const url=new URL(path,base);for(const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
    // An upstream proxy may return an HTML error/challenge with HTTP 200.
    // Try once without the Next cache, never accept it as an empty JSON list.
    // The second attempt has a smaller timeout; do not retry auth or 404 errors.
    async function read(bypassCache=false){
      const timeout=config.timeoutMs??15000;
      const init:FetchOptions={method:'GET',headers:{Accept:'application/json'},signal:AbortSignal.timeout(bypassCache?Math.min(timeout,8000):timeout),redirect:'error'};
      if(fresh||bypassCache||revalidate===0) init.cache='no-store'; else init.next={revalidate,tags:['wordpress']};
      let response:Response;
      try{response=await fetcher(url,init);}catch{throw new WordPressError(null,'لم نتمكن من الاتصال بمصدر المحتوى.');}
      if(!response.ok){
        let code:string|undefined;try{const data=await response.json();if(typeof data?.code==='string') code=data.code;}catch{/* upstream HTML or empty body */}
        throw new WordPressError(response.status,'تعذر استرجاع المحتوى من ووردبريس.',code);
      }
      try{return {data:await response.json() as unknown,headers:response.headers};}
      catch{throw new WordPressError(response.status,'استجابة المصدر ليست JSON صالحة.','invalid_json');}
    }
    try{return await read();}catch(error){
      if(error instanceof WordPressError && error.code==='invalid_json' && error.status===200)return read(true);
      throw error;
    }
  }
  async function getMedia(id:number){
    checkedInt(id,1,Number.MAX_SAFE_INTEGER,'media ID');
    try{return mediaSchema.parse((await request('media/'+id,{})).data);}
    catch(error){if(error instanceof WordPressError&&error.status===404)return null;throw error;}
  }
  async function enrich(post:WpPost):Promise<Article>{
    let media=null;
    if(post.featured_media&&!safeUrl(parseEmbeddedMedia(post)?.source_url,origin.href,'image')&&!safeUrl(post.jetpack_featured_media_url,origin.href,'image')){
      try{media=await getMedia(post.featured_media);}catch{/* A missing media service must not break otherwise valid text. */}
    }
    return normalizePost(post,origin.href,media);
  }
  async function batch(posts:WpPost[]){
    const result:Article[]=[];
    for(let i=0;i<posts.length;i+=4) result.push(...await Promise.all(posts.slice(i,i+4).map(enrich)));
    return result;
  }
  async function listPosts(options:ListOptions={}):Promise<ArticlePage>{
    const page=checkedInt(options.page??1,1,100000,'page');
    const perPage=checkedInt(options.perPage??12,1,100,'perPage');
    const params:Record<string,string>={page:String(page),per_page:String(perPage),orderby:'date',order:'desc',status:'publish',_embed:EMBED,_fields:LIST_FIELDS};
    if(options.categoryIds?.length) params.categories=[...new Set(options.categoryIds.map(id=>checkedInt(id,1,Number.MAX_SAFE_INTEGER,'category ID')))].join(',');
    const search=options.search?.trim();if(search){if(search.length>160)throw new Error('Search query too long');params.search=search;}
    const response=await request('posts',params,!!search);
    const posts=z.array(postSchema).parse(response.data);
    return {items:await batch(posts),page,perPage,total:headerInt(response.headers,'X-WP-Total'),totalPages:headerInt(response.headers,'X-WP-TotalPages')};
  }
  async function getPost(id:number):Promise<Article|null>{
    checkedInt(id,1,Number.MAX_SAFE_INTEGER,'post ID');
    try{
      const post=postSchema.parse((await request('posts/'+id,{_embed:EMBED})).data);
      if(post.id!==id || (post.status&&post.status!=='publish') || post.content?.protected) return null;
      return enrich(post);
    }catch(error){if(error instanceof WordPressError&&error.status===404)return null;throw error;}
  }
  async function listCategories():Promise<WpCategory[]>{
    const all:WpCategory[]=[];
    let page=1;let count=1;
    do{
      const response=await request('categories',{page:String(page),per_page:'100',hide_empty:'false',orderby:'id',order:'asc'});
      all.push(...z.array(categorySchema).parse(response.data));
      count=headerInt(response.headers,'X-WP-TotalPages')??1;page++;
    }while(page<=count&&page<=100);
    return all;
  }
  return {listPosts,getPost,getMedia,listCategories};
}
