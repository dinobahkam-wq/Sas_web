'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
  return <section className="notice" role="alert"><h1 className="page-title">تعذر تحميل المحتوى</h1><p>يرجى إعادة المحاولة. قد يكون مصدر المحتوى غير متاح مؤقتًا.</p><button onClick={reset} style={{marginTop:18}}>إعادة المحاولة</button></section>;
}
