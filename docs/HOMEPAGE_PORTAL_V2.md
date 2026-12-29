# SAS Web — Homepage Portal V2 (experiment)

**Status:** rejected by the owner; historical record only. Superseded in the new experimental branch by [Regional Identity V3](HOMEPAGE_REGIONAL_IDENTITY_V3.md). The V2 photographic files remain available on the V2 branch.

**Branch:** `experiment/sas-homepage-portal-v2`, based on `feat/sas-web-editorial-design-v1` at `c0c8f1c3a88b588128c1e35b7a87e4a92091a8f2` (approved editorial pages and typography).

## Intent
- The homepage is an entrance to the whole platform, not a research article landing page.
- A real photograph of historic Shibam, Hadramout, integrates into the paper-colored opening composition, distinct from article imagery. The archival photo (1999) is credited and linked in the interface. It is a proposed identity asset, subject to owner approval; see `public/brand/photography/README.md`.
- The identity heading is the existing editorial slogan «من الخبر إلى المعرفة».
- A compact directory links to populated editorial sections; mixed highlights select actual material from research, opinion/analysis, and developments. The directory and highlights are followed by separate studies/reports, political analyses, economic readings, opinions, international press, and news sections.
- The selection algorithm validates real category assignments and deduplicates article IDs, reserving material for scarce sections. Empty sections are not filled with invented content.
- The existing header, mobile menu/search drawer, typography, colors, footer, inner pages, and historical URLs remain unchanged.

## Architecture
WordPress remains the public REST content source. React Server Components render the homepage with ISR (300 seconds); no client-only SPA, no WordPress writes, no new credentials or API endpoints, no new package dependencies. The locally served archival JPEG is an identity asset rather than editorial content. Default noindex remains in force.

## Verification
Run `npm run check`, `npm run test:live`, and `npm run build -- --webpack`. Run `npm run test:pages` against a local preview, including real homepage links, photo bytes and attribution, duplicate prevention, unchanged drawer, all inner routes and bundled font binaries. Visual review on phone and desktop is still required.

## Review / rollback
From a clean existing clone:
```bash
git fetch origin
git switch --track origin/experiment/sas-homepage-portal-v2
npm run dev -- --webpack
```
For later visits to the experiment, use `git switch experiment/sas-homepage-portal-v2` and `git pull --ff-only`.
Stop the dev server before changing branches. Roll back with `git switch feat/sas-web-editorial-design-v1`; restart the dev server. Neither branch is merged or deployed by this experiment.
