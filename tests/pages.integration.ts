import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'cheerio';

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

test('homepage uses approved label and the real published study',async()=>{
  const {$,response}=await open('/');
  assert.equal($('h1').text().trim(),'الرئيسية');
  assert.ok($('a[href="/post/5934"]').length || $('.lead-study-title a[href^="/post/"]').length);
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

test('the old Arabic about path redirects to the new about page; public font route remains disabled in production',async()=>{
  const {response}=await open('/'+encodeURIComponent('عن-المنصة'),307);
  assert.equal(new URL(response.headers.get('location')!,base).pathname,'/about');
  const {response:lowercase}=await open('/'+encodeURIComponent('عن-المنصة').toLowerCase(),307);
  assert.equal(new URL(lowercase.headers.get('location')!,base).pathname,'/about');
  await open('/api/preview-fonts/styles.css',404);
});
