# SAS Editorial Details V3.2 — review branch

Branch: `experiment/sas-editorial-details-v32`, from Paper Identity V3.1 `a17c12cfc46335f773ecf33b472db4e7d03cbceb`.
The owner accepted the V3.1 direction and requested refinements; no merge or production change is authorised.

- Keep the masthead map and paper palette untouched. Local consistent SVG icons in site navigation, menu/search, editorial/inner headings, dates and more links. Facebook destination is the existing SAS-Media-Engine `scripts/v74/brand.mjs` link, not a tracking widget or an external SDK.
- Latin/Western digits in Arabic date and number formatting (Asia/Aden). Display-only normalisation in titles, metadata, archive/search, and article prose after existing sanitization. Preserve original WordPress data, query values, URLs/attributes, pre/code samples and media/documents.
- Category tone is derived from the same actually assigned category used for its pill, including mixed spotlight, archive, search, and individual post. Media dimensions remain stable even on a failed image request; vertical covers are not cropped. Card headings use medium rather than bold, same font sizes; inline per-line tint follows words and the article's category, not a full-width card background. Thin neutral date pill pushed to the left even when two lines are required. More links subtly tinted.
- Existing SVG map remains server-rendered, with only a small client observer for replay of the existing CSS slogan. No loop, no extra bundle dependencies, no animation in reduced-motion. No new map/news motion built: it remains a proposal to test separately.
- No package changes, WordPress writes, data-fetch changes, route changes or indexing/deployment.

## Local review
Stop the old server:
```bash
cd ~/SAS-WEB &&
git fetch origin &&
git switch --track origin/experiment/sas-editorial-details-v32 &&
npm run dev -- --webpack
```
Rollback without discarding changes: switch to `experiment/sas-paper-identity-v31` and restart.

## Verification
- TypeScript and 29/29 unit tests passed, including Western digits and the exact category-tone mapping.
- Live read-only WordPress integration passed (24 categories, 1,658 posts; representative study 5934 and news 5927).
- Production Webpack build passed; homepage ISR remains five minutes. Local production HTTP/page integration tests: 7/7 passed, including real article templates, section and legacy URLs, search pagination, and original brand fonts.
- Chromium at 320, 390, 768 and 1440 CSS pixels: no horizontal overflow or client errors, seven section-heading icons, eight drawer icons, the existing Facebook URL, Western dates, weight 500 and inline cloned highlight fragments. Category aligns right and date left, wrapping separately where necessary on the narrowest screen. Mobile drawer opens and closes.
- Actual scroll away and back replays the original slogan successfully; reduced-motion disables animation. Individual article, archive and search layouts checked at 390 CSS pixels.
- External WordPress images did not load in the isolated Chromium environment; SSR content/API passed and image boxes remain fixed, including on failure. Confirm actual media and Facebook link destination on the owner's device before acceptance.
