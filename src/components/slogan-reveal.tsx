'use client';

import { useEffect, useRef } from 'react';

// Server HTML is readable without JS; CSS performs the initial animation.
// Observe only the wording, not the whole page. Reset once it fully exits.
export function SloganReveal({first: firstText,second: secondText}:{first:string;second:string}){
  const ref=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const heading=ref.current;
    if(!heading||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)heading.removeAttribute('data-reveal');
      else if(entry.intersectionRatio>=.35)heading.setAttribute('data-reveal','active');
    },{threshold:[0,.35]});
    observer.observe(heading);
    return ()=>observer.disconnect();
  },[]);
  return <h1 ref={ref} id="home-identity-heading" aria-label={firstText+' '+secondText} data-reveal="active">
    <span className="regional-slogan-segment" data-text={firstText} aria-hidden="true"><span>{firstText}</span></span>{' '}
    <span className="regional-slogan-segment regional-slogan-second" data-text={secondText} aria-hidden="true"><span>{secondText}</span></span>
  </h1>;
}
