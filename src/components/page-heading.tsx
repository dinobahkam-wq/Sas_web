import Link from 'next/link';

type Crumb = { label:string; href:string };
export function Breadcrumbs({parents=[],current}:{parents?:Crumb[];current:string}){
  return <nav className="breadcrumb" aria-label="مسار الصفحة"><ol>
    <li><Link href="/">الرئيسية</Link></li>
    {parents.map(parent=><li key={parent.href}><Link href={parent.href}>{parent.label}</Link></li>)}
    <li aria-current="page">{current}</li>
  </ol></nav>;
}

export function PageHeading({title,parents=[],description}:{title:string;parents?:Crumb[];description?:string}){
  return <header className="inner-heading">
    <Breadcrumbs parents={parents} current={title}/>
    <h1 className="page-title">{title}</h1>
    {description&&<p className="inner-description">{description}</p>}
  </header>;
}
