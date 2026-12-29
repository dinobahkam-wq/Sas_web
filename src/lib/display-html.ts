import { load } from 'cheerio';
import { westernDigits } from './format';

// Only presentation text is changed, after the existing server-side sanitizer.
// Never alter URL/attribute values, stored source, code samples or preformatted text.
export function withWesternHtmlDigits(html:string):string{
  if(!/[\u0660-\u0669\u06f0-\u06f9]/.test(html))return html;
  const $=load(html,{},false);
  // Traverse direct text nodes of each element and the fragment root.
  for(const parent of [$.root().get(0)!, ...$('*').get()]){
    if($(parent).closest('pre,code').length)continue;
    for(const node of $(parent).contents().get()){
      if(node.type==='text'){
        // Preserve displayed URLs as literal identifiers too.
        node.data=node.data.replace(/(?:https?:\/\/|www\.)[^\s<>]+|[\u0660-\u0669\u06f0-\u06f9]/g,part=>/^(?:https?:\/\/|www\.)/.test(part)?part:westernDigits(part));
      }
    }
  }
  return $.html();
}
