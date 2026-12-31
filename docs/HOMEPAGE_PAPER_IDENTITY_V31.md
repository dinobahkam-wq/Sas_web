# SAS Web — Paper Identity V3.1 (experiment)

**Branch:** `experiment/sas-paper-identity-v31`. Parent: Regional Identity V3 (`1d61f413af8a5830236f5b975a0923b7ea688e08`). The owner approved testing a paper-integrated map and heading patterns, not merging or deploying. Regional V3, photo V2 and editorial V1 remain unchanged.

## Design
- Use the page paper background itself (`--sas-bg`) throughout the hero. No dark banner, gradient wash, blurring, background rectangle, graticule or heavy border.
- The intact original Thmanyah Serif Display slogan is now dark ink and brand teal. Desktop composition brings the slogan closer to the map; on phones it has a deliberate gap, and the map is shorter.
- Retain the original Natural Earth 50m dataset and projection (see V3 source notes). Clip individual geographic line segments rather than paint clipped polygon outlines: no artificially drawn straight crop boundaries. Generate variable-width pen ribbons along their real centerlines, narrowing geometrically to a point at open ends. Closed contours and Yemen islands remain real. The neighboring land is not filled; Yemen uses a restrained paper/teal tint.
- Two asymmetric, open, deterministic ink orbits replace mechanically concentric circles. These are neither physical routes nor quantitative coverage.
- Add one local paper texture and muted ink per real homepage editorial section, behind its heading only. Section identity remains explicit in the text. Keep titles in high-contrast ink, links in the brand teal, no new labels or cards. The pattern accent does not replace existing information or interaction.
- WordPress integration, ISR, content selection, typography outside the masthead, and header/drawer are unchanged. No client dependency or network request is added. No production modifications.

## Review
After stopping the dev server:
```bash
git fetch origin
git switch --track origin/experiment/sas-paper-identity-v31
npm run dev -- --webpack
```
Rollback: `git switch experiment/sas-regional-identity-v3`, then restart. Stable V1 remains separately available.

## Verification
- `npm run check`: TypeScript and 25/25 unit tests passed.
- Live WordPress integration passed (24 categories, 1,658 posts at review time).
- Production Webpack build passed; homepage ISR remains five minutes.
- Production page integration: 7/7 passed, including real study/news, legacy routes, sections, search pagination and served brand fonts.
- Chromium at 320, 390, 768 and 1440 CSS pixels: matching hero/page background, original slogan font loaded, no horizontal overflow or slogan clipping, seven distinct section textures, no duplicate category menu. Mobile drawer opens. Homepage and representative legacy routes returned HTTP 200.
- Visual inspection confirmed pen-stroke contours and heading texture on phone and desktop. External article images did not load in the isolated Chromium environment; their rendering remains to be verified on the owner's device. No article image logic was changed.
