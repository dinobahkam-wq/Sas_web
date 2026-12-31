# SAS Web — Regional Identity V3 (experiment)
**Branch:** `experiment/sas-regional-identity-v3` based on the V2 experiment. V2's photographic hero was rejected by the owner. The approved V1 editorial branch remains unchanged. No merge/deployment.

## Visual decisions
- Replace the rejected photographic banner, gradients and on-screen photo credit entirely with an integrated, crisp, dark teal cartographic masthead. Remove all six duplicate navigation links under the hero; preserve the existing header and mobile menu/search drawer exactly.
- Reuse SAS Media Engine's regional-map extraction and clipping approach from `scripts/v72/extract-map.py` and `scripts/v72/render.mjs` at commit `a52c3f129cdda2203dceb001c371185d89d71382`. Upgrade the same Natural Earth country geometry from 110m to 50m so Socotra and other islands are present. Use local equirectangular editorial projection (not suitable for quantitative measurements).
- Real international boundaries are preserved from the dataset, while Yemen is highlighted in the brand palette. Concentric rings are purely symbolic editorial reach, not physical locations, offices, air routes, radio coverage, or operational activity. No operational/military layers; no assertion of sovereign recognition in disputed areas.
- Slogan restored verbatim from SAS_Platform `src/app/page.tsx` at `482e8da2578793f8e4de994f4f102d63aecce9af`: «مِن الخَبر، إِلى المعرِفَة». Original Serif Display Regular font, two whole shaped spans, RTL outline then fill as inspired by the previous site's `sas-split-hero.css`. No per-letter animation, no animation loops, static readable reduced-motion/print state. The original font is unmodified; its notices remain in the source. Existing editorial fonts are unchanged.
- Mixed selections and separate editorial sections from V2 remain; no additional entry navigation. Content still comes from WordPress with ISR (300 seconds), server HTML and noindex.

## Geographic data provenance (repository only)
Natural Earth Admin 0 Countries 1:50m, version **5.1.1**, public domain. Source: https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries/
Archive: https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip
SHA-256: `5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139`.
Use `python scripts/import-regional-map.py path/to/ne_50m_admin_0_countries.zip src/lib/geography/regional-map.json` to reproduce the locally bundled geographic dataset. No remote map tile requests, keys, or runtime dependencies. Data/geometry validation and font hash tests ensure reproducibility. Source attribution is stored here, not on the identity visual; Natural Earth is public domain and does not require attribution on the visual.

## Review
Stop the local development server, fetch the new branch and switch to it:
```bash
git fetch origin
git switch --track origin/experiment/sas-regional-identity-v3
npm run dev -- --webpack
```
Rollback: `git switch feat/sas-web-editorial-design-v1`, then restart. The rejected V2 branch also remains intact.

## Verification results
- TypeScript + 23 local tests passed; live WordPress REST test passed (24 categories, 1,658 published materials); production webpack build passed with homepage ISR at 300 seconds.
- All 7 page integration tests passed against the local standalone build, including original font binary, section links, legacy paths, document/news templates and duplicate prevention.
- Chromium verified the homepage at 320, 390, 768 and 1440 CSS pixels: no horizontal overflow, loaded Serif Display, no slogan clipping, no client-side errors, no secondary navigation, mobile drawer opens. Reduced-motion and completed animated state tested. External WordPress article thumbnails could not load in the isolated Chromium preview network; the homepage REST/HTML data and unchanged image paths were validated. Real-device visual acceptance remains required.
