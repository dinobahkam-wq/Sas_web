// Western numerals in Arabic text, without changing the underlying value.
export const westernDigits=(text:string)=>text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x06f0?0x06f0:0x0660)));
const dateFormatter=new Intl.DateTimeFormat('ar-YE',{numberingSystem:'latn',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Aden'});
const numberFormatter=new Intl.NumberFormat('ar-YE',{numberingSystem:'latn'});
export const formatDate=(iso:string|null)=>iso ? dateFormatter.format(new Date(iso)) : '';
export const formatNumber=(value:number)=>numberFormatter.format(value);
export const safePage=(value:string|string[]|undefined)=>{const v=typeof value==='string'&&/^\d+$/.test(value)?Number(value):1;return Number.isSafeInteger(v)&&v>=1&&v<=100000?v:1;};
export const canonical=(path:string)=>new URL(path,process.env.SITE_URL||'http://localhost:3000').href;
export const isIndexable=()=>process.env.SITE_INDEXABLE==='true';
