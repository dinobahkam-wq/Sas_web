import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import { createHash } from 'node:crypto';
import { readdirSync,readFileSync } from 'node:fs';

const base = new URL(process.env.SAS_TEST_URL || 'http://127.0.0.1:3000');
if (!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('SAS page smoke tests must target a local preview server.');
async function open(path:string,status=200){
  const response=await fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(45000)});
  assert.equal(response.status,status,path+' HTTP status');
  return {response,$:load(await response.text())};
}
const paths = [
  ['/reports','الدراسات والتقارير'],
  ['/political-analysis','التحليلات السياسية'],
  ['/economical-readings','قراءات اقتصادية'],
  ['/articles-opinions','المقالات والرأي'],
  ['/international-press','الصحافة الدولية'],
  ['/news','الأخبار والمستجدات'],
  ['/archive?page=2','الأرشيف'],
  ['/media','الوسائط والبرامج'],
  ['/infographic','المعرفة البصرية'],
  ['/post/category/hadhramout','حضرموت'],
  ['/local-sport-2','رياضة محلية'],
  ['/about','عن ساس']
] as const;

test('homepage is a photographic editorial portal with real distinct sections, source credit and no duplicate articles',async()=>{
  const {$,response}=await open('/');
  assert.equal($('h1').text().trim(),'من الخبر إلى المعرفة');
  assert.equal($('.home-identity').length,1);
  assert.equal($('.home-identity img').attr('src'),'/brand/photography/shibam-1999.jpg');
  assert.ok($('.home-photo-credit a[href*="creativecommons.org/licenses/by-sa/3.0"]').length);
  const photo=await fetch(new URL($('.home-identity img').attr('src')!,base));
  assert.equal(photo.status,200);
  assert.equal(createHash('sha256').update(Buffer.from(await photo.arrayBuffer())).digest('hex'),'69b409803cc347389a30ec7fed646a999b039cc4b105fd84f2165f79edfe4e58');
  const links=$('.portal-directory a').map((_,a)=>$(a).attr('href')).get();
  assert.ok(links.includes('/reports'));
  assert.ok(links.includes('/economical-readings'));
  assert.ok(links.includes('/articles-opinions'));
  assert.ok(links.includes('/news'));
  assert.ok($('.portal-spotlight-grid article').length>=2);
  const ids=$('.portal-content article .card-title a').map((_,a)=>$(a).attr('href')).get();
  assert.ok(ids.length>=10);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(ids.every(link=>/^\/post\/\d+$/.test(link)));
  assert.equal($('#mobile-nav-drawer').length,1);
  assert.equal($('.mobile-menu-btn').text(),'القائمة والبحث');
  assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/);
});

test('actual study and news render the correct templates and documents on the server',async()=>{
  const {$:study}=await open('/post/5934');
  assert.match(study('h1').text(),/ورقة تقدير موقف/);
  assert.equal(study('.document-layout').length,1);
  assert.match(study('.document-links a').first().attr('href')||'',/^https:\/\/.*\.pdf$/i);
  assert.equal(study('.document-cover img').length,1);
  assert.equal(study('.related-section a[href="/post/5934"]').length,0);
  const {$:news}=await open('/post/5927');
  assert.match(news('h1').text(),/وزير التعليم العالي/);
  assert.equal(news('.document-layout').length,0);
  assert.equal(news('.article-hero img').length,1);
  assert.equal(news('.article-body .wp-block-post-featured-image').length,0);
});

test('all primary page types and representative legacy archives render Arabic server HTML',async()=>{
  for(let i=0;i<paths.length;i+=3){
    await Promise.all(paths.slice(i,i+3).map(async ([path,title])=>{
      const {$,response}=await open(path);
      assert.ok($('h1').text().includes(title),path+' title');
      assert.equal($('html').attr('dir'),'rtl',path+' RTL');
      assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/,path);
      if(path.startsWith('/archive')) assert.ok($('.archive-pagination').length);
      console.log('HTTP 200',path);
    }));
  }
});

test('search preserves the selected real category and query during pagination',async()=>{
  const {$}=await open('/search?q='+encodeURIComponent('حضرموت')+'&category=4');
  assert.equal($('#archive-query').attr('value'),'حضرموت');
  assert.equal($('#archive-category option[selected]').attr('value'),'4');
  assert.ok($('.inner-card-grid article').length);
  const href=$('.archive-pagination a[rel="next"]').attr('href');
  if(href){
    const url=new URL(href,base);
    assert.equal(url.searchParams.get('category'),'4');
    assert.equal(url.searchParams.get('q'),'حضرموت');
    const {$:second}=await open(url.pathname+url.search);
    assert.ok(second('.inner-card-grid article').length);
  }
});

test('the old Arabic about path redirects to the new about page; the old font-preview route is removed',async()=>{
  const {response}=await open('/'+encodeURIComponent('عن-المنصة'),307);
  assert.equal(new URL(response.headers.get('location')!,base).pathname,'/about');
  const {response:lowercase}=await open('/'+encodeURIComponent('عن-المنصة').toLowerCase(),307);
  assert.equal(new URL(lowercase.headers.get('location')!,base).pathname,'/about');
  await open('/api/preview-fonts/styles.css',404);
});

test('actual brand font binaries are served by the production stylesheets',async()=>{
  const {$}=await open('/about');
  assert.equal($('link[href="/api/preview-fonts/styles.css"]').length,0);
  const cssUrls=$('link[rel="stylesheet"]').map((_,a)=>$(a).attr('href')).get();
  const fontUrls=new Set<string>();
  let styles='';
  for(const href of cssUrls){
    const cssUrl=new URL(href,base);
    assert.equal(cssUrl.origin,base.origin);
    const response=await fetch(cssUrl);
    assert.equal(response.status,200,href);
    const css=await response.text();
    styles+=css;
    for(const match of css.matchAll(/url\(\s*['"]?([^'")]+\.otf(?:\?[^'")]+)?)['"]?\s*\)/g)){
      const url=new URL(match[1],cssUrl);
      assert.equal(url.origin,base.origin);
      fontUrls.add(url.href);
    }
  }
  for(const variable of ['--font-sas-display','--font-sas-reading','--font-sas-noto'])assert.ok(styles.includes(variable),variable);
  const expected=new Set(['tajarib-taweel','thmanyah-sans'].flatMap(family=>
    readdirSync('src/app/fonts/'+family).filter(file=>file.endsWith('.otf')).map(file=>
      createHash('sha256').update(readFileSync('src/app/fonts/'+family+'/'+file)).digest('hex')
    )
  ));
  assert.equal(expected.size,10);
  for(const url of fontUrls){
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    const binary=Buffer.from(await response.arrayBuffer());
    assert.equal(binary.subarray(0,4).toString('ascii'),'OTTO',url);
    expected.delete(createHash('sha256').update(binary).digest('hex'));
  }
  assert.equal(expected.size,0,'all ten approved OTF binaries must be served by the app');
});
