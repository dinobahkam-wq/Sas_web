import type { ReactNode } from 'react';

const paths = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M10 20v-6h4v6"/></>,
  spotlight: <><path d="m12 3 2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.9L12 3Z"/></>,
  research: <><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z"/><path d="M12 6v14M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1"/></>,
  politics: <><path d="M4 10 12 4l8 6M3 11h18M6 12v6m6-6v6m6-6v6M4 20h16"/></>,
  economy: <><path d="M4 4v16h16M8 16v-4m4 4V9m4 7V6"/><path d="m8 8 4-3 4 1 4-3"/></>,
  opinion: <><path d="M4 5h12l4 4v10H4zM16 5v4h4M8 11h7m-7 4h8"/><path d="m16 17 3-3"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-4 6-4 9s1 6 4 9c3-3 4-6 4-9s-1-6-4-9Z"/></>,
  news: <><path d="M4 5h16v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M8 9h8v4H8zM8 16h8"/></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/></>,
  media: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></>,
  search: <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/></>,
  menu: <path d="M3 5h18M3 12h18M3 19h18"/>,
  'menu-search': <><path d="M3 5h18M3 11h8M3 17h6"/><circle cx="16" cy="15" r="3.5"/><path d="m18.6 17.6 3 3"/></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  up: <path d="M12 20V5m-6 6 6-6 6 6"/>,
  contents: <><path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></>,
  more: <path d="M19 12H5m6-6-6 6 6 6"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/></>,
  facebook: <path fill="currentColor" stroke="none" d="M14.2 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6a21 21 0 0 0-2.5-.2c-2.5 0-4.2 1.5-4.2 4.3v2.2H8V13h2.8v8z"/>,
} satisfies Record<string,ReactNode>;

export type EditorialIconName = keyof typeof paths;

export function EditorialIcon({name,className=''}:{name:EditorialIconName;className?:string}){
  return <svg className={`editorial-icon ${className}`.trim()} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;
}
