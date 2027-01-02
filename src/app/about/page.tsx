import type { Metadata } from 'next';
import { NavigationLink as Link } from '@/components/navigation-link';
import { canonical } from '@/lib/format';
import { PageHeading } from '@/components/page-heading';
import { editorialProducts } from '@/lib/editorial-products';

export const metadata:Metadata = {title:'عن ساس',description:'منصة ساس للإعلام والدراسات — من الخبر إلى المعرفة',alternates:{canonical:canonical('/about')}};
export default function AboutPage(){
  return <div className="about-page">
    <PageHeading icon="info" title="عن ساس"/>
    <section className="about-intro">
      <img src="/brand/sas-logo.png" width={1283} height={617} alt="شعار ساس" className="about-logo"/>
      <div>
        <h2>من الخبر إلى المعرفة</h2>
        <p>ساس منصة للإعلام والدراسات تجمع بين متابعة المستجدات وإتاحة الدراسات والتقارير والتحليلات والمقالات والمواد المعرفية.</p>
        <p>نهدف إلى تقديم تجربة قراءة عربية تتيح الوصول إلى المواد المنشورة، وفهم سياق الأحداث، والعودة إلى الأرشيف والوثائق المرفقة عند توفرها.</p>
      </div>
    </section>
    <section className="about-sections" aria-labelledby="about-content">
      <h2 id="about-content">تصفح محتوى ساس</h2>
      <div className="about-section-list">
        {Object.values(editorialProducts).filter(product=>product.active&&product.href).map(product=><Link key={product.key} href={product.href!}><span>{product.title}</span><span aria-hidden="true">←</span></Link>)}
        <Link href="/archive"><span>الأرشيف العام</span><span aria-hidden="true">←</span></Link>
      </div>
    </section>
  </div>;
}
