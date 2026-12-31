import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { atlasHeaderEnabled } from '../src/lib/editorial-experience';

test('atlas header has independent rollback and preserves earlier designs', () => {
  for (const mode of ['legacy', 'journal-v1', 'experience-v1']) {
    assert.equal(atlasHeaderEnabled(mode, 'atlas'), false);
  }
  assert.equal(atlasHeaderEnabled('polish-v1', 'classic'), false);
  assert.equal(atlasHeaderEnabled('polish-v1', 'atlas'), true);
});

test('atlas uses the existing map, shaped slogan and scoped responsive CSS', () => {
  const header = readFileSync('src/components/home-identity.tsx', 'utf8');
  const css = readFileSync('src/app/atlas-header.css', 'utf8');
  assert.match(header, /atlasHeaderEnabled\(\)/);
  assert.match(header, /<RegionalIdentityMap\/>/);
  assert.match(header, /<SloganReveal first=\{first\} second=\{second\}\/>/);
  assert.doesNotMatch(header, /رؤية تحليلية معمقة/);
  assert.match(css, /@media \(max-width: 700px\)/);
  assert.match(css, /@media print/);
  assert.doesNotMatch(css, /animation:|infinite|backdrop-filter|url\(/);
  const selectors = css.match(/^\s*\.sas-journal[^{}]+\{/gm) ?? [];
  assert.ok(selectors.length > 10);
  assert.ok(selectors.every(selector => selector.includes('.home-identity--atlas')));
});

test('drawer keeps its flexible input without inline shorthand hydration drift', () => {
  const header = readFileSync('src/components/site-header.tsx', 'utf8');
  const css = readFileSync('src/app/globals.css', 'utf8');
  assert.match(header, /className="mobile-search-input"/);
  assert.match(css, /\.mobile-drawer \.mobile-search-input \{ flex: 1; \}/);
  assert.doesNotMatch(header, /style=\{\{ flex: 1 \}\}/);
});
