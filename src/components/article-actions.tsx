'use client';

import { useState } from 'react';

export function CopyArticleLink({url}:{url:string}){
  const [state,setState]=useState<'idle'|'copied'|'manual'>('idle');
  async function copy(){
    try{
      await navigator.clipboard.writeText(url);
      setState('copied');
    }catch{setState('manual');}
  }
  return <div className="article-copy">
    <button className="outline-button" type="button" onClick={copy}>{state==='copied'?'تم النسخ':'نسخ رابط المادة'}</button>
    <span role="status" className="sr-only">{state==='copied'?'تم نسخ رابط المادة':state==='manual'?'انسخ الرابط من الحقل الظاهر':''}</span>
    {state==='manual'&&<input type="text" dir="ltr" aria-label="رابط المادة للنسخ" value={url} readOnly onFocus={event=>event.currentTarget.select()}/>}
  </div>;
}
