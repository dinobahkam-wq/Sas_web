// Presentation tokens only. The chosen actual WordPress category controls both
// the category pill and article title tint, never the containing homepage section.
import type { EditorialIconName } from '../components/editorial-icon';
import { editorialProducts, type EditorialProductKey } from './editorial-products';

export type EditorialTone = 'study-report'|'political-analysis'|'economic-reading'|'opinion'|'international-press'|'news'|'neutral';
export const productIcons: Record<EditorialProductKey,EditorialIconName> = {
  'study-report':'research',
  'political-analysis':'politics',
  'economic-reading':'economy',
  opinion:'opinion',
  'international-press':'globe',
  news:'news',
  'daily-briefing':'news',
  'visual-knowledge':'media',
  'expert-commentary':'opinion',
  'policy-dossier':'research',
};
export const categoryTone=(id:number|null):EditorialTone=>{
  if(id===null)return 'neutral';
  if([19,20].includes(id))return 'economic-reading';
  const product=Object.values(editorialProducts).find(p=>p.active&&p.categoryIds.includes(id));
  return product ? product.key as EditorialTone : 'neutral';
};

export function sectionIcon(categoryIds:readonly number[] = [],slug?:string):EditorialIconName{
  if(slug==='archive')return 'archive';
  if(slug==='media'||slug==='infographic')return 'media';
  const product=Object.values(editorialProducts).find(p=>p.categoryIds.length&&categoryIds.some(id=>p.categoryIds.includes(id)));
  if(product)return productIcons[product.key];
  return categoryIds.length ? 'archive' : 'info';
}

// Existing approved brand manifest in SAS-Media-Engine/scripts/v74/brand.mjs.
export const sasFacebookUrl='https://www.facebook.com/share/1Ef2xXRhoG/';
