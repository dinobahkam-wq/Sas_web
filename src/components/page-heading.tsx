import { NavigationLink as Link } from '@/components/navigation-link';
import { westernDigits } from '@/lib/format';
import { EditorialIcon, type EditorialIconName } from './editorial-icon';

type Crumb = { label:string; href:string };
export function Breadcrumbs({parents=[],current}:{parents?:Crumb[];current:string}){
  return <nav className="breadcrumb" aria-label="مسار الصفحة"><ol>
    <li><Link href="/">الرئيسية</Link></li>
    {parents.map(parent=><li key={parent.href}><Link href={parent.href}>{westernDigits(parent.label)}</Link></li>)}
    <li aria-current="page">{westernDigits(current)}</li>
  </ol></nav>;
}

export function PageHeading({title,parents=[],description,icon}:{title:string;parents?:Crumb[];description?:string;icon?:EditorialIconName}){
  return <header className="inner-heading" data-sas-reveal="polish">
    <Breadcrumbs parents={parents} current={title}/>
    <h1 className="page-title">{icon&&<EditorialIcon name={icon}/>}<span>{westernDigits(title)}</span></h1>
    {description&&<p className="inner-description">{westernDigits(description)}</p>}
  </header>;
}
