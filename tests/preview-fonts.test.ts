import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { findPreviewFont, isLocalFontPreviewEnabled, isLocalPreviewRequest, previewFonts, previewStylesheet, resolvePreviewFont } from '../src/lib/preview-fonts';

test('private fonts are enabled only during non-indexable development', () => {
  assert.equal(isLocalFontPreviewEnabled({ NODE_ENV:'development', SITE_INDEXABLE:'false' }), true);
  assert.equal(isLocalFontPreviewEnabled({ NODE_ENV:'development', SITE_INDEXABLE:'true' }), false);
  assert.equal(isLocalFontPreviewEnabled({ NODE_ENV:'production' }), false);
  assert.equal(isLocalFontPreviewEnabled({ NODE_ENV:'test' }), false);
});

test('font preview rejects external and forwarded requests', () => {
  const req = (url:string, host:string, extra:Record<string,string> = {}) => new Request(url,{headers:{host,...extra}});
  assert.equal(isLocalPreviewRequest(req('http://localhost:3000/a','localhost:3000')),true);
  assert.equal(isLocalPreviewRequest(req('http://127.0.0.1:3000/a','127.0.0.1:3000',{'x-forwarded-for':'127.0.0.1'})),true);
  assert.equal(isLocalPreviewRequest(req('https://sas-media.net/a','sas-media.net')),false);
  assert.equal(isLocalPreviewRequest(req('http://localhost:3000/a','sas-media.net')),false);
  assert.equal(isLocalPreviewRequest(req('http://localhost:3000/a','localhost:3000',{'x-forwarded-for':'203.0.113.1'})),false);
  assert.equal(isLocalPreviewRequest(req('http://localhost:3000/a','localhost:3000',{'forwarded':'for=203.0.113.1'})),false);
});

test('preview manifest allows only exact named font files', () => {
  const face = previewFonts[0];
  assert.equal(findPreviewFont([face.folder,face.file]),face);
  assert.equal(findPreviewFont(['..','private.otf']),undefined);
  assert.equal(findPreviewFont([face.folder,'unlisted.otf']),undefined);
  assert.equal(findPreviewFont([face.folder,face.file,'anything']),undefined);
  assert.doesNotMatch(previewStylesheet([]), /@font-face|--sas-preview-/);
  assert.match(previewStylesheet([face]), /--sas-preview-display:"TajaribTaweel"/);
  assert.doesNotMatch(previewStylesheet([face]), /--sas-preview-sans/);
});

test('preview paths cannot escape the approved local font root', async t => {
  const dir=await mkdtemp(path.join(tmpdir(),'sas-preview-tests-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const face=previewFonts[0],root=path.join(dir,'fonts');
  await mkdir(path.join(root,face.folder),{recursive:true});
  const target=path.join(root,face.folder,face.file);
  assert.equal(await resolvePreviewFont(root,face),null);
  await writeFile(target,'fixture');
  assert.ok(await resolvePreviewFont(root,face));
  await rm(target);
  const outside=path.join(dir,'outside.otf');await writeFile(outside,'fixture');
  try { await symlink(outside,target,'file'); }
  catch(error) { if (process.platform==='win32') { t.diagnostic('Windows symlink privilege unavailable');return; } throw error; }
  assert.equal(await resolvePreviewFont(root,face),null);
});
