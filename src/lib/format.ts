export const formatDate=(iso:string|null)=>iso ? new Intl.DateTimeFormat('ar-YE',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Aden'}).format(new Date(iso)) : '';
export const safePage=(value:string|string[]|undefined)=>{const v=typeof value==='string'&&/^\d+$/.test(value)?Number(value):1;return Number.isSafeInteger(v)&&v>=1&&v<=100000?v:1;};
export const canonical=(path:string)=>new URL(path,process.env.SITE_URL||'http://localhost:3000').href;
export const isIndexable=()=>process.env.SITE_INDEXABLE==='true';
