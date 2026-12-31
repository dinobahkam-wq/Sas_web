import { load } from 'cheerio';
import type { Article } from './wordpress/normalize';

export type SourceByline = {name:string;prefix:string};

/** Accept a separate, explicitly marked first paragraph only; flattened
 * excerpts and sentences quoting a person are never evidence of authorship. */
export function explicitSourceByline(html:string):SourceByline|null {
  const $=load(html,{},false);
  const blocks=$.root().children().filter((_,node)=>!$(node).is('figure')&&Boolean($(node).text().trim()));
  if(blocks.length<2||!blocks.first().is('p'))return null;
  const prefix=blocks.first().text().replace(/\s+/gu,' ').trim();
  const marker=prefix.match(/^(?:بقلم|مقال)\s*[:：/\-]\s*(.+)$/u);
  if(!marker)return null;
  const name=marker[1].split(/\s+[–—-]\s+/u)[0].trim();
  // Conservative Arabic names only; no guesses for ambiguous descriptions.
  if(!/^[\p{Script=Arabic}\p{M}]+(?: [\p{Script=Arabic}\p{M}]+){1,5}$/u.test(name)||/\p{N}/u.test(name)||name.length>70)return null;
  return {name,prefix};
}

// The public REST list flattens the first paragraphs. These bylines were
// verified against the original published body, not the WP account's name or
// avatar. Require the same leading source excerpt so later edits cannot
// silently retain an obsolete attribution. No extra requests at render time.
const verifiedBylines: Readonly<Record<number, SourceByline>> = {
  5416: {name:'محمد بافقير',prefix:'بقلم / محمد بافقير – باحث سياسي'},
  5401: {name:'منصور علي التميمي',prefix:'بقلم / منصور علي التميمي'},
  5393: {name:'حسن علوي الكاف',prefix:'2026بقلم / حسن علوي الكاف24 اغسطس'},
  5319: {name:'أمجد يسلم صبيح',prefix:'مقال: أمجد يسلم صبيح'},
};

export function opinionByline(article: Pick<Article,'id'|'categoryIds'|'excerpt'|'sourceByline'>) {
  if(!article.categoryIds.includes(11))return null;
  const reviewed=verifiedBylines[article.id];
  const known=article.sourceByline ?? (reviewed&&article.excerpt.startsWith(reviewed.prefix+' ')?reviewed:null);
  if(!known)return null;
  const words=known.name.split(/\s+/u);
  const initials=[words[0],words[words.length-1]].map(word=>Array.from(word)[0]).join('');
  return {name:known.name,initials,excerpt:article.excerpt.startsWith(known.prefix+' ')?article.excerpt.slice(known.prefix.length).trimStart():article.excerpt};
}
