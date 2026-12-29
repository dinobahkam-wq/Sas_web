import test from 'node:test';
import assert from 'node:assert/strict';
import { imagePresentation } from '../src/lib/editorial-image';
import { normalizePost, type ArticleImage } from '../src/lib/wordpress/normalize';
import { postSchema } from '../src/lib/wordpress/schema';
import studyFixture from './fixtures/post-5934.json';
import newsFixture from './fixtures/post-5927.json';

const origin='https://www.sas-media.net';
const normalize=(data:unknown)=>normalizePost(postSchema.parse(data),origin);
const image=(patch:Partial<ArticleImage>={}) : ArticleImage => ({
  url:origin+'/photo.jpg',cardUrl:origin+'/photo.jpg',alt:'صورة',width:800,height:1200,variants:[],...patch,
});

test('true study cover uses paper; actual news uses photographic styling',()=>{
  const study=normalize(studyFixture),news=normalize(newsFixture);
  assert.equal(imagePresentation(study.image!,study.id).kind,'paper');
  assert.equal(imagePresentation(news.image!,news.id).kind,'photo');
  assert.equal(imagePresentation(study.image!,study.id).ratio,786/1111);
});
test('portrait metadata alone does not imply a research cover; unknown dimensions stay neutral',()=>{
  assert.equal(imagePresentation(image(),1776).kind,'portrait');
  assert.equal(imagePresentation(image({url:origin+'/IMG-20250823-WA0125.jpg'}),1776).kind,'paper');
  assert.equal(imagePresentation(image({url:origin+'/IMG-20250823-WA0125.jpg'}),999).kind,'portrait');
  assert.equal(imagePresentation(image({width:1200,height:800,alt:'غلاف التقرير'}),100).kind,'photo');
  assert.equal(imagePresentation(image({url:origin+'/coverage.jpg'}),100).kind,'portrait');
  assert.equal(imagePresentation(image({alt:'غلاف البحث'}),100).kind,'paper');
  assert.equal(imagePresentation(image({width:null}),100).kind,'unknown');
  assert.equal(imagePresentation(image({height:0}),100).kind,'unknown');
});
test('card selection will not use a hard-cropped WordPress derivative',()=>{
  const original=origin+'/original.jpg',proportional=origin+'/proportional.jpg',crop=origin+'/crop.jpg';
  const data={id:999,title:{rendered:'عنوان'},_embedded:{'wp:featuredmedia':[{source_url:original,media_details:{
    width:1200,height:1800,sizes:{cropped:{source_url:crop,width:640,height:480},scaled:{source_url:proportional,width:768,height:1152}}
  }}]}};
  assert.equal(normalize(data).image?.cardUrl,proportional);
  const media=data._embedded['wp:featuredmedia'][0];
  assert.equal(normalize({...data,_embedded:{'wp:featuredmedia':[{...media,media_details:{width:1200,height:1800,sizes:{cropped:media.media_details.sizes.cropped}}}]}}).image?.cardUrl,original);
});
