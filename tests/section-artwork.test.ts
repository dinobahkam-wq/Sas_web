import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { portalKeys } from '../src/lib/home-portal';
import { sectionArtwork, sectionArtworkSize } from '../src/lib/section-artwork';

test('the seven homepage sections have distinct lightweight local WebP artwork with alpha', () => {
  assert.deepEqual(Object.keys(sectionArtwork).sort(), ['spotlight', ...portalKeys].sort());
  const files = Object.values(sectionArtwork);
  assert.equal(new Set(files).size, 7);
  let bytes = 0;
  for (const path of files) {
    assert.match(path, /^\/brand\/section-art\/[a-z-]+\.webp$/);
    const asset = readFileSync('public' + path);
    assert.equal(asset.toString('ascii', 0, 4), 'RIFF');
    assert.equal(asset.toString('ascii', 8, 12), 'WEBP');
    assert.equal(asset.toString('ascii', 12, 16), 'VP8X');
    assert.ok((asset[20] & 0x10) !== 0, path + ' alpha');
    assert.equal(asset.readUIntLE(24, 3) + 1, sectionArtworkSize.width);
    assert.equal(asset.readUIntLE(27, 3) + 1, sectionArtworkSize.height);
    assert.ok(asset.length < 65_000, path + ' file budget');
    bytes += asset.length;
  }
  assert.ok(bytes < 320_000, 'total art payload budget');
});

test('artwork is an explicit homepage-only opt-in and does not add navigation or runtime animation', () => {
  const header = readFileSync('src/components/section-header.tsx', 'utf8');
  const home = readFileSync('src/app/page.tsx', 'utf8');
  const css = readFileSync('src/app/section-artwork.css', 'utf8');
  assert.match(header, /artwork\?: SectionArtworkKey/);
  assert.match(header, /alt="" aria-hidden="true"/);
  assert.match(header, /loading="lazy" decoding="async"/);
  assert.match(home, /artwork=\{key\}/);
  assert.match(home, /artwork="spotlight"/);
  assert.match(css, /grid-template-areas: "\. art" "title art"/);
  assert.match(css, /object-fit: contain/);
  assert.match(css, /@media print/);
  assert.doesNotMatch(css, /@keyframes|animation:|backdrop-filter/);
});

test('compact section cards have no action row and reserve artwork protrusion in flow', () => {
  const css = readFileSync('src/app/section-artwork.css', 'utf8');
  const home = readFileSync('src/app/page.tsx', 'utf8');
  assert.doesNotMatch(home, /moreHref=|moreLabel=|عرض الكل|جميع المواد/);
  assert.match(css, /grid-template-rows: var\(--section-card-lift\) auto;/);
  assert.match(css, /overflow: visible/);
  assert.match(css, /:has\(> \.section-header--illustrated\)\s*{[^}]*--section-grain: color-mix\(in srgb, var\(--section-ink, var\(--sas-teal\)\) 7%, transparent\)/s);
  assert.match(css, /\.section-header--illustrated::before\s*{[^}]*inset: var\(--section-card-lift\) 0 0;[^}]*background-image: var\(--section-pattern, none\)/s);
  assert.match(css, /\.section-header--illustrated \.section-title-group::before\s*{\s*content: none;/);
  assert.doesNotMatch(css, /\.section-more|"more art"/);
  assert.match(css, /\.section-title-group\s*{[^}]*align-self: center;/s);
  assert.match(css, /\.section-header-art\s*{[^}]*align-self: start;/s);
  assert.match(css, /@media \(max-width: 560px\)/);
});
