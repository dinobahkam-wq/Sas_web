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

test('homepage is a regional editorial portal with real distinct sections, original slogan and no secondary menu',{skip:process.env.SAS_TEST_DESIGN !== 'legacy'},async()=>{
  const {$,response}=await open('/');
  assert.equal($('h1').attr('aria-label'),'مِن الخَبر، إِلى المعرِفَة');
  assert.equal($('.regional-identity').length,1);
  assert.equal($('.regional-identity-map').length,1);
  for(const code of ['YEM','SAU','OMN','ARE','SOM'])assert.ok($('.regional-identity-map path[data-country="'+code+'"]').length);
  assert.equal($('.home-identity img,.home-photo-credit,.portal-directory').length,0);
  for(const link of ['/reports','/political-analysis','/economical-readings','/articles-opinions','/international-press','/news','/archive']){
    assert.equal($('.nav-bar a[href="'+link+'"]').length,1,link+' desktop navigation');
    assert.equal($('#mobile-nav-drawer a[href="'+link+'"]').length,1,link+' mobile navigation');
  }
  assert.ok($('.portal-spotlight-grid article').length>=2);
  const ids=$('.portal-content article .card-title a').map((_,a)=>$(a).attr('href')).get();
  assert.ok(ids.length>=10);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(ids.every(link=>/^\/post\/\d+$/.test(link)));
  assert.equal($('#mobile-nav-drawer').length,1);
  assert.equal($('#mobile-nav-drawer').attr('aria-hidden'),'true');
  assert.ok($('#mobile-nav-drawer').is('[inert]'));
  assert.equal($('.editorial-card[data-sas-reveal=card]').length,$('.editorial-card').length);
  assert.equal($('.section-title-group[data-sas-reveal=heading]').length,$('.section-title-group').length);
  assert.equal($('.sas-reading-progress').length,0);
  assert.equal($('.mobile-menu-btn').text(),'القائمة');
  assert.equal($('.mobile-search-btn').attr('aria-controls'),'mobile-nav-drawer');
  assert.equal($('.mobile-search-btn').attr('aria-label'),'البحث في ساس');
  assert.equal($('.mobile-menu-btn svg').length,1);
  assert.equal($('.header-social').attr('href'),'https://www.facebook.com/share/1Ef2xXRhoG/');
  assert.equal($('.section-heading-text svg').length,$('.section-heading-text').length);
  assert.equal($('.portal-content .section-more').length,0,'no redundant homepage more links');
  const artKeys=['spotlight','study-report','political-analysis','economic-reading','opinion','international-press','news'];
  assert.equal($('.section-header--illustrated').length, artKeys.length);
  assert.equal($('.section-header-art').length, artKeys.length);
  for(const key of artKeys){
    const art=$('.section-header-art[data-section-art="'+key+'"]');
    assert.equal(art.length,1,key);
    const header = art.parent('.section-header--illustrated');
    assert.equal(header.length,1,key+' card');
    assert.equal(header.children('.section-title-group').length,1,key+' title inside card');
    assert.equal(header.find('a,button').length,0,key+' decorative heading has no controls');
    assert.equal(art.attr('alt'),'');
    assert.equal(art.attr('aria-hidden'),'true');
    assert.equal(art.attr('loading'),'lazy');
    assert.equal(art.attr('width'),'432');
    assert.equal(art.attr('height'),'320');
    assert.equal(art.attr('src'),'/brand/section-art/'+key+'.webp');
    const asset=await fetch(new URL(art.attr('src')!,base));
    assert.equal(asset.status,200,key+' artwork');
    assert.match(asset.headers.get('content-type')||'',/image\/webp/);
  }
  const cards=$('.portal-spotlight-grid article');
  assert.ok(new Set(cards.map((_,card)=>$(card).attr('data-editorial-tone')).get()).size>=2);
  assert.equal($('.portal-content .card-title .title-ink').length,$('.portal-content .card-title').length);
  assert.ok($('.portal-content .category-pill').length);
  assert.equal($('.report-editorial-layout .layout-lead').length,1);
  assert.ok($('.report-secondary-list .variant-row').length);
  assert.ok($('.portal-section--political-analysis .layout-analysis .card-excerpt').length);
  assert.ok($('.portal-section--news .layout-news-row').length);
  assert.equal($('.portal-section--news .variant-normal').length,0);
  assert.ok($('.portal-section--opinion .author-name').length);
  assert.ok($('.portal-section--opinion .layout-opinion').length);
  assert.doesNotMatch($('.portal-section--opinion .author-name').text(),/Abdullah/);
  assert.equal($('.portal-spotlight-grid').attr('tabindex'),'0');
  assert.ok($('.card-media [data-media-kind="paper"]').length);
  assert.ok($('.card-media [data-media-kind="photo"]').length);
  assert.equal($('.card-media .media-artwork img').length,$('.card-media').length);
  assert.equal($('.card-media.preserve-cover').length,0);
  assert.ok($('.portal-content .date-pill svg').length);
  for(const date of $('.date-pill').get()){
    assert.match($(date).text(),/[0-9]/);
    assert.doesNotMatch($(date).text(),/[\u0660-\u0669\u06f0-\u06f9]/);
  }
  assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/);
});

test('Journal homepage presents the actual editorial hierarchy without losing content, source images or navigation',{skip:process.env.SAS_TEST_DESIGN === 'legacy'},async()=>{
  const {$,response}=await open('/');
  assert.equal($('html').attr('dir'),'rtl');
  assert.equal($('body.sas-journal-theme').length,1);
  assert.equal($('.sas-journal .regional-identity-map').length,1);
  assert.equal($('h1').attr('aria-label'),'مِن الخَبر، إِلى المعرِفَة');
  assert.equal($('.journal-front .journal-article--feature').length,1);
  assert.ok($('.journal-selection article').length>=1);
  const keys=['study-report','political-analysis','economic-reading','opinion','international-press','news'];
  for(const key of keys) assert.equal($('.journal-section--'+key).length,1,key);
  const links=$('.journal-title a').map((_,a)=>$(a).attr('href')).get();
  assert.ok(links.length>=10);
  assert.equal(new Set(links).size,links.length);
  assert.ok(links.every(link=>/^\/post\/\d+$/.test(link)));
  assert.equal($('.section-header-art,.portal-directory').length,0);
  assert.ok($('.journal-media [data-media-kind="paper"] img').length);
  assert.ok($('.journal-media [data-media-kind="photo"] img').length);
  assert.ok($('.journal-meta time').length);
  assert.ok($('.journal-byline').length);
  for(const date of $('.journal-meta time').get()) assert.doesNotMatch($(date).text(),/[\u0660-\u0669\u06f0-\u06f9]/);
  for(const link of ['/reports','/political-analysis','/economical-readings','/articles-opinions','/international-press','/news','/archive']){
    assert.equal($('.nav-bar a[href="'+link+'"]').length,1,link);
    assert.equal($('#mobile-nav-drawer a[href="'+link+'"]').length,1,link);
  }
  assert.equal($('#mobile-nav-drawer').attr('aria-hidden'),'true');
  assert.ok($('#mobile-nav-drawer').is('[inert]'));
  assert.equal($('.mobile-search-btn').attr('aria-controls'),'mobile-nav-drawer');
  assert.equal($('.header-social').attr('href'),'https://www.facebook.com/share/1Ef2xXRhoG/');
  assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/);
});

test('actual study and news render the correct templates and documents on the server',async()=>{
  const {$:study}=await open('/post/5934');
  assert.match(study('h1').text(),/ورقة تقدير موقف/);
  assert.equal(study('.document-layout').length,1);
  if(study('body.sas-experience-theme').length){
    assert.equal(study('.reading-edition .edition-document-resources .document-links').length,1);
    assert.equal(study('.reading-edition .edition-reading-grid .article-body').length,1);
    assert.equal(study('.reading-edition h1').length,1);
    if(study('body.sas-interaction-polish').length){
      assert.equal(study('.reading-navigator a[href="#sas-article-title"]').length,1);
      assert.equal(study('.reading-gauge[data-ready]').length,0);
      assert.equal(study('.reading-edition #sas-article-title').length,1);
      assert.equal(study('.reading-navigator').parents('#sas-reading-article').length,1);
    }
  }
  assert.equal(study('.sas-reading-progress[role=progressbar]').length,1);
  assert.equal(study('.sas-reading-progress').attr('aria-valuenow'),'0');
  assert.equal(study('.sas-reading-progress').attr('data-reading-article'),'5934');
  assert.equal(study('#sas-reading-article').length,1);
  assert.equal(study('#sas-reading-article .related-section').length,0);
  assert.equal(study('.article-heading .category-pill').length,1);
  assert.equal(study('.article-heading .date-pill svg').length,1);
  assert.match(study('.document-links a').first().attr('href')||'',/^https:\/\/.*\.pdf$/i);
  assert.equal(study('.document-cover [data-media-kind="paper"] img').length,1);
  assert.equal(study('.related-section a[href="/post/5934"]').length,0);
  const {$:news}=await open('/post/5927');
  assert.match(news('h1').text(),/وزير التعليم العالي/);
  assert.equal(news('.document-layout').length,0);
  assert.equal(news('.sas-reading-progress').length,1);
  assert.equal(news('.sas-reading-progress').attr('data-reading-article'),'5927');
  assert.equal(news('.article-hero [data-media-kind="photo"] img').length,1);
  assert.equal(news('.article-body .wp-block-post-featured-image').length,0);
});

test('home and article React Flight buffers need no standalone motion or progress client element',async()=>{
  for(const path of ['/?utm_source=chatgpt.com','/post/5934']){
    const response=await fetch(new URL(path,base),{headers:{RSC:'1'},signal:AbortSignal.timeout(45000)});
    assert.equal(response.status,200,path);
    assert.match(response.headers.get('content-type')||'',/text\/x-component/);
    const payload=await response.text();
    assert.match(payload,/"SiteHeader"/,path+' existing client boundary');
    assert.doesNotMatch(payload,/,"(?:SasMotion|ReadingProgress)"\]/,path+' obsolete client reference');
  }
});

test('all primary page types and representative legacy archives render Arabic server HTML',async()=>{
  for(let i=0;i<paths.length;i+=3){
    await Promise.all(paths.slice(i,i+3).map(async ([path,title])=>{
      const {$,response}=await open(path);
      assert.ok($('h1').text().includes(title),path+' title');
      assert.equal($('html').attr('dir'),'rtl',path+' RTL');
      assert.equal($('.section-header-art').length,0,path+' no decorative homepage artwork');
      assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/,path);
      if(path.startsWith('/archive')) {
        assert.ok($('.archive-pagination').length);
        assert.doesNotMatch($('.archive-result-meta,.page-numbers').text(),/[\u0660-\u0669\u06f0-\u06f9]/);
      }
      if($('body.sas-experience-theme').length){
        const modes:Record<string,string>={'/reports':'research','/political-analysis':'analysis','/articles-opinions':'opinion','/news':'news','/media':'visual','/infographic':'visual','/archive?page=2':'list'};
        if(modes[path]&&$('.inner-card-grid').length)assert.equal($('.edition-index').attr('data-index-mode'),modes[path],path);
        if(path==='/archive?page=2')assert.equal($('.index-feature').length,0);
      }
      console.log('HTTP 200',path);
    }));
  }
});

test('search preserves the selected real category and query during pagination',async()=>{
  const {$}=await open('/search?q='+encodeURIComponent('حضرموت')+'&category=4');
  assert.equal($('#archive-query').attr('value'),'حضرموت');
  assert.equal($('#archive-category option[selected]').attr('value'),'4');
  assert.ok($('.inner-card-grid article').length);
  if($('body.sas-experience-theme').length)assert.equal($('.edition-index').attr('data-index-mode'),'search');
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

test('the homepage loads the exact original Serif Display font locally',async()=>{
  const {$}=await open('/');
  const expected=createHash('sha256').update(readFileSync('src/app/fonts/thmanyah-serif-display/thmanyah-serif-display-regular.otf')).digest('hex');
  let found=false;
  for(const href of $('link[rel="stylesheet"]').map((_,a)=>$(a).attr('href')).get()){
    const url=new URL(href,base);
    const res=await fetch(url);
    assert.equal(res.status,200);
    const css=await res.text();
    for(const match of css.matchAll(/url\(\s*['"]?([^'")]+\.otf(?:\?[^'")]+)?)['"]?\s*\)/g)){
      const font=await fetch(new URL(match[1],url));
      assert.equal(font.status,200);
      if(createHash('sha256').update(Buffer.from(await font.arrayBuffer())).digest('hex')===expected)found=true;
    }
  }
  assert.ok(found,'original Serif Display font must be served by homepage CSS');
});
