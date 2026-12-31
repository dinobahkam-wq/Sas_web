'use client';

import { useEffect, useRef, useState } from 'react';
import { EditorialIcon } from './editorial-icon';

// Copy → check confirmation is adapted from affectUI Message Actions (MIT,
// Copyright (c) 2026 Florian Höller). Keep the existing real clipboard and
// manual fallback; no agent actions or imported theme.
export function CopyArticleLink({url,polish=false}:{url:string;polish?:boolean}){
  const [state,setState]=useState<'idle'|'copied'|'manual'>('idle');
  const manual=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    if(!polish)return;
    if(state==='manual'){
      manual.current?.focus();
      manual.current?.select();
    }
    if(state==='copied'){
      const timer=window.setTimeout(()=>setState('idle'),3000);
      return ()=>window.clearTimeout(timer);
    }
  },[state,polish]);
  async function copy(){
    try{
      await navigator.clipboard.writeText(url);
      setState('copied');
    }catch{setState('manual');}
  }
  return <div className="article-copy">
    <button className={'outline-button'+(polish?' polish-copy':'')} data-copy-state={polish?state:undefined} type="button" onClick={copy}>
      {polish&&<EditorialIcon key={state==='copied'?'check':'copy'} name={state==='copied'?'check':'copy'}/>}
      <span>{state==='copied'?'تم النسخ':'نسخ رابط المادة'}</span>
    </button>
    <span role="status" className="sr-only">{state==='copied'?'تم نسخ رابط المادة':state==='manual'?'انسخ الرابط من الحقل الظاهر':''}</span>
    {state==='manual'&&<input ref={manual} type="text" dir="ltr" aria-label="رابط المادة للنسخ" value={url} readOnly onFocus={event=>event.currentTarget.select()}/>}
  </div>;
}
