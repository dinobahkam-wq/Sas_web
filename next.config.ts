import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const config = (phase: string): NextConfig => {
  // Only the explicitly bundled font files in src/app/fonts are used. Avoid accidentally
  // copying untracked legacy assets from public/fonts into the production package.
  const publicFonts = path.join(process.cwd(), 'public', 'fonts');
  if (phase === PHASE_PRODUCTION_BUILD && existsSync(publicFonts) && readdirSync(publicFonts).length > 0) {
    throw new Error('SAS: move old untracked font files from public/fonts to .local-fonts before building; the approved fonts are already bundled in src/app/fonts.');
  }

  return {
    output: 'standalone',
    poweredByHeader: false,
    outputFileTracingExcludes: {
      '/*': ['./.local-fonts/**/*', './public/fonts/**/*'],
      'next-server': ['./.local-fonts/**/*', './public/fonts/**/*'],
    },
    async redirects() {
      // Match the historical percent-encoded WordPress page before dynamic routing.
      return [{source: "/"+encodeURIComponent("عن-المنصة"), destination: "/about", permanent: false}];
    },
    async headers() {
      return [
        { source: '/:path*', headers: [
          {key: 'X-Content-Type-Options', value: 'nosniff'},
          {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
          ...(process.env.SITE_INDEXABLE === 'true' ? [] : [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}])
        ] }
      ];
    }
  };
};

export default config;
