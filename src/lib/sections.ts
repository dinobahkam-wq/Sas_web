export type Section={slug:string;title:string;categoryIds:number[]};
const primary:Section[]=[
 {slug:'reports',title:'الدراسات والتقارير',categoryIds:[10,15]},
 {slug:'political-analysis',title:'التحليلات السياسية',categoryIds:[14]},
 {slug:'economical-readings',title:'قراءات اقتصادية',categoryIds:[16]},
 {slug:'articles-opinions',title:'المقالات والرأي',categoryIds:[11]},
 {slug:'news',title:'الأخبار والمستجدات',categoryIds:[4,5,6,8]},
 {slug:'international-press',title:'الصحافة الدولية',categoryIds:[9]},
 {slug:'media',title:'الوسائط والبرامج',categoryIds:[3,12,22,23,24,25]},
];
const legacy:Section[]=[
 {slug:'uncategorized',title:'غير مصنف',categoryIds:[1]},
 {slug:'podcast',title:'بودكاست',categoryIds:[3]},
 {slug:'hadhramout',title:'أخبار حضرموت',categoryIds:[4]},
 {slug:'local-news',title:'أخبار محلية',categoryIds:[5]},
 {slug:'world-arab-news',title:'أخبار عربية ودولية',categoryIds:[6]},
 {slug:'local-sport',title:'رياضة محلية',categoryIds:[7]},
 {slug:'local-sport-2',title:'رياضة محلية',categoryIds:[7]},
 {slug:'society',title:'المجتمع المدني',categoryIds:[8]},
 {slug:'interviews-discussing',title:'المقابلات والحوارات',categoryIds:[12]},
 {slug:'world-arab-sport',title:'رياضة عربية ودولية',categoryIds:[13]},
 {slug:'social-studies',title:'دراسات اجتماعية',categoryIds:[15]},
 {slug:'medicine-health',title:'الطب والصحة',categoryIds:[17]},
 {slug:'culture-art',title:'ثقافة وفن',categoryIds:[18]},
 {slug:'economy',title:'الاقتصاد',categoryIds:[19]},
 {slug:'business',title:'مال وأعمال',categoryIds:[20]},
 {slug:'weather',title:'الطقس',categoryIds:[21]},
 {slug:'videos',title:'مكتبة الفيديو',categoryIds:[22]},
 {slug:'pictures',title:'مكتبة الصور',categoryIds:[23]},
 {slug:'discussing-events',title:'جلسات حوارية',categoryIds:[24]},
 {slug:'infographic',title:'المعرفة البصرية',categoryIds:[25]},
];
export const sections=[...primary,...legacy];
export const nav=primary.filter(s=>['reports','political-analysis','articles-opinions','news','international-press'].includes(s.slug));
export const getSection=(slug:string)=>sections.find(s=>s.slug===slug);
export const archivePath=(slug:string)=>'/'+encodeURIComponent(slug);
