import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const originals = [
  [
    "src/app/fonts/tajarib-taweel/tajarib-taweel-black.otf",
    "e10b9f9f51cce832ae87920014756701e25b8aae"
  ],
  [
    "src/app/fonts/tajarib-taweel/tajarib-taweel-bold.otf",
    "e0a6e4678748de293f4587fca34e97d390689b7a"
  ],
  [
    "src/app/fonts/tajarib-taweel/tajarib-taweel-light.otf",
    "25dedfcaa86c51af8028c1881f43cd12ed8be66a"
  ],
  [
    "src/app/fonts/tajarib-taweel/tajarib-taweel-medium.otf",
    "9165f5980a8d160c851ad3c885f08c136f384466"
  ],
  [
    "src/app/fonts/tajarib-taweel/tajarib-taweel-regular.otf",
    "b4d09fa158b47fe7239ee3d267a88a33988e07b9"
  ],
  [
    "src/app/fonts/thmanyah-sans/thmanyah-sans-black.otf",
    "eaa210ce55e9b6323b940235d766b6bb5b56d9f6"
  ],
  [
    "src/app/fonts/thmanyah-sans/thmanyah-sans-bold.otf",
    "349937a73e14f681a3d4cb95e966aa7cec35bcc3"
  ],
  [
    "src/app/fonts/thmanyah-sans/thmanyah-sans-light.otf",
    "aebd416113380e9e96bbe9bfbc5c4a008b2f7b67"
  ],
  [
    "src/app/fonts/thmanyah-sans/thmanyah-sans-medium.otf",
    "87fdec346be83a9dcc9eed5ea8aa04cc5a87faef"
  ],
  [
    "src/app/fonts/thmanyah-sans/thmanyah-sans-regular.otf",
    "ca891297805da60b4b4e6d3a6f02cd7c0f2f33b7"
  ],
  [
    "src/app/fonts/tajarib-taweel/about_this_font.txt",
    "564ee845c282fdabe45af6237ec5a6f9c31342a6"
  ],
  [
    "src/app/fonts/tajarib-taweel/link.url",
    "d6cd62d349da5eb36ae552f342dff99a0dd00efa"
  ],
  [
    "src/app/fonts/thmanyah-sans/free_no_change.txt",
    "e490fc8cbfc3b72b59c13502c6a2b22d0dc0c54c"
  ],
  [
    "src/app/fonts/thmanyah-sans/link.url",
    "f1bcfaeaeb4559636a16f31ea2a1f3db21263631"
  ]
] as const;

test('brand originals and their notices match the source Git blobs byte for byte', () => {
  for (const [path, sha] of originals) {
    const data = readFileSync(path);
    const hash = createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
    assert.equal(hash,sha,path);
    if(path.endsWith('.otf')) assert.equal(data.subarray(0,4).toString('ascii'),'OTTO',path);
  }
});

test('both brand font families are bundled with all real weights in development and production', () => {
  const layout = readFileSync('src/app/layout.tsx','utf8');
  const css = readFileSync('src/app/globals.css','utf8');
  for (const [path] of originals.filter(([path])=>path.endsWith('.otf'))) {
    assert.ok(layout.includes(path.replace('src/app/','./')),path);
  }
  assert.match(css,/--sas-font-display:\s*var\(--font-sas-display\),\s*var\(--font-sas-noto\)/);
  assert.match(css,/--sas-font-sans:\s*var\(--font-sas-reading\),\s*var\(--font-sas-noto\)/);
  assert.doesNotMatch(layout,/preview-fonts|NODE_ENV/);
});
