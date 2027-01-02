import { NavigationLink as Link } from '@/components/navigation-link';
import { westernDigits } from '@/lib/format';
import { categoryPath } from '@/lib/content-pages';
import type { WpCategory } from '@/lib/wordpress/schema';

export function CategoryNavigation({categories,allHref,activeId,title='تصفح التصنيفات'}:{categories:WpCategory[];allHref:string;activeId?:number;title?:string}){
  if(!categories.length)return null;
  return <nav className="category-navigation" aria-label={title}>
    <details open={categories.length<=5 ? true : undefined}>
    <summary>{title}</summary>
    <div className="archive-cats">
      <Link href={allHref} aria-current={activeId===undefined?'page':undefined}>الكل</Link>
      {categories.map(category=><Link key={category.id} href={categoryPath(category.slug)} aria-current={activeId===category.id?'page':undefined}>{westernDigits(category.name)}</Link>)}
    </div>
    </details>
  </nav>;
}
