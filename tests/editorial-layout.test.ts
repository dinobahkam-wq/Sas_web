import test from 'node:test';
import assert from 'node:assert/strict';
import { explicitSourceByline, opinionByline } from '../src/lib/editorial-byline';
import { imageCardFit } from '../src/lib/editorial-image';
import type { ArticleImage } from '../src/lib/wordpress/normalize';
import { normalizePost } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';

test('explicit byline is extracted only from a separately marked paragraph',()=>{
  assert.deepEqual(explicitSourceByline('<p>بقلم / منصور علي التميمي</p><p>فقرة المقال</p>'),{name:'منصور علي التميمي',prefix:'بقلم / منصور علي التميمي'});
  assert.equal(explicitSourceByline('<p>بقلم / منصور علي التميمي مع قرب الدراسة</p>'),null);
  assert.equal(explicitSourceByline('<p>قال الصحفي عمّار بن جوهر</p><p>فقرة المقال</p>'),null);
  assert.equal(explicitSourceByline('<p>بقلم / منصور علي التميمي</p>'),null);
  const data=normalizePost(postSchema.parse({id:12,title:{rendered:'عنوان'},categories:[11],excerpt:{rendered:'<p>بقلم / منصور علي التميمي</p><p>فقرة المقال</p>'}}),'https://www.sas-media.net');
  assert.equal(opinionByline(data)?.name,'منصور علي التميمي');
});

test('known original byline is not the WordPress publisher or a person mentioned in the title',()=>{
  const x={id:5401,categoryIds:[11],excerpt:'بقلم / منصور علي التميمي مع قرب بداية العام الدراسي'};
  assert.deepEqual(opinionByline(x),{name:'منصور علي التميمي',initials:'ما',excerpt:'مع قرب بداية العام الدراسي'});
  assert.equal(opinionByline({...x,excerpt:'قال الصحفي منصور علي التميمي'}),null);
  assert.equal(opinionByline({...x,id:123}),null);
  assert.equal(opinionByline({...x,categoryIds:[4]}),null);
  assert.equal(opinionByline({id:5369,categoryIds:[11],excerpt:'قال الصحفي عمّار بن جوهر إن هناك محاولة'}),null);
});
test('only modest landscape cropping; covers, portraits, graphics and unknown ratios retain full picture',()=>{
  const image:ArticleImage={url:'https://www.sas-media.net/photo.jpg',cardUrl:'https://www.sas-media.net/photo.jpg',alt:'الصورة',width:1080,height:607,variants:[]};
  assert.equal(imageCardFit(image,1,16/9),'cover');
  assert.equal(imageCardFit(image,1,4/3),'cover');
  assert.equal(imageCardFit({...image,width:300,height:400,alt:'غلاف دراسة'},1,16/9),'contain');
  assert.equal(imageCardFit({...image,width:400,height:400},1,4/3),'contain');
  assert.equal(imageCardFit({...image,width:300,height:400},1,4/3),'contain');
  assert.equal(imageCardFit({...image,alt:'خريطة اليمن'},1,16/9),'contain');
  assert.equal(imageCardFit({...image,width:null},1,16/9),'contain');
  assert.equal(imageCardFit({...image,width:4000,height:1000},1,4/3),'contain');
});
