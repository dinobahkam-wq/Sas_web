# SAS Web — Repository instructions

- Keep WordPress as the sole authoritative content source. Read public REST only unless the owner explicitly approves a separate write task.
- Never commit credentials, tokens, admin exports, private user data, or raw bulk API responses. This repository is public.
- Do not modify production WordPress, DNS, VPS, or deploy without explicit approval and a validated rollback plan.
- Preserve /post/{id} and test legacy category paths. Keep WordPress API, media, and admin routes reachable during future migration.
- Default to server-rendered HTML. Do not convert the site to a client-only SPA. Cache sanely, validate responses, sanitize HTML on the server, preserve source dates and publisher attribution.
- Read docs/ARCHITECTURE.md and docs/SAS-Web-Discovery-V1.md before architectural changes.
- Design Arabic-first RTL, mobile-friendly, accessible. Use actual site content, no fabricated articles or product categories. Follow docs/DESIGN_SYSTEM.md and preserve official brand assets. Use bundled Tajarib Taweel for large/section headings, Thmanyah Sans Medium (500) for small card titles in Editorial Detail V3.2, and Thmanyah Sans for reading text. Noto Sans Arabic is the fallback. The owner approved reuse of the original font files from SAS_Platform; preserve their source notices and exact binaries (see src/app/fonts/BRAND-FONTS.md). Do not publish other private assets or expose the development server publicly.
- Identity artwork must not display source/credit text or generic image overlays. Use owned or suitably licensed assets that permit that treatment; retain source data, notices and rights documentation in the repository and never suppress legally required attribution. Preserve the approved mobile menu/search drawer; do not add a duplicate homepage directory. Regional Identity V3 and its Serif Display slogan are experimental pending visual acceptance. On the V3.1 paper experiment, keep the masthead background identical to the site paper; no dark map panel, image blur or artificial crop borders. Use geometrically tapered geographic ink and subtle title-local editorial patterns; retain the underlying map dataset and avoid changing national boundaries. V3.2: keep the approved drawer, use small local SVG icons, the existing SAS Facebook link, Western display digits (0–9) with Arabic dates in Asia/Aden, and category-derived inline title tint. Do not modify URLs or source content to format digits. Replay the existing slogan only after it leaves and re-enters the viewport; respect reduced motion. The proposed animated map/news sequence is not approved for implementation.
- Editorial Layout V2 is an isolated experiment pending visual acceptance: uniform 16:9 and 4:3 preview slots, preserve covers and graphic content, use a restrained photo crop only in previews, a lead-and-list report section, compact news lists, verified bylines only (never infer writer identity from publisher avatars), and a single touch-scroll spotlight on phones. Separate search and menu buttons must operate the same approved drawer; keep the rest of the homepage identity unchanged.
- SAS Motion System V1 is an isolated experiment on top of Editorial Layout V2: one opt-in, finite IntersectionObserver/Web Animations controller for offscreen editorial headings and cards; short incoming App Router fades, measured desktop active underline, CSS-only in-flow drawer, safe landscape hover, and article-only reading progress. Never hide server content pending JavaScript, block navigation, animate Arabic per letter, zoom documents/graphics, or add continuous GPU animation. Honor live reduced-motion preferences, keyboard focus and print; preserve the existing slogan replay, map, drawer, content, layout and paths. No new dependency or data/API write. See docs/SAS_MOTION_SYSTEM_V1.md.
- SAS Section Identity V1 is a separate experiment on top of Motion V1. Keep seven lightweight transparent WebP ink illustrations confined to the homepage section headers; decorative images are not evidence or article media. Preserve actual section titles, icons, routes, patterns and content layout. More links remain accessible beside the title area. Background Threads and editorial glass are deferred; do not introduce GPU animation or a new global background in this experiment. See docs/SAS_SECTION_IDENTITY_V1.md.
- SAS Editorial Section Cards V2 is the next isolated upgrade on the same Section Identity experiment branch. Replace the title-local pattern with one restrained paper card per illustrated homepage section header; title, icon and 44px minimum more-link target stay inside the card, and the existing transparent artwork protrudes above its top edge with space reserved in flow. Retain the seven original WebP files, section-specific patterns/tones, existing hover/focus and reduced-motion behavior. No glass, global backdrop, new navigation, content/API changes or clipping. See docs/SAS_SECTION_IDENTITY_V1.md.
- Motion compatibility fix on Section Identity V1: invoke the motion and reading-progress hooks from the established SiteHeader client boundary. Do not reintroduce an independent streamed SasMotion or ReadingProgress client element in the server tree; the reading progress markup is server-rendered. Keep query-only movement tied to actual main content updates. Review dev on a fresh localhost port when a stale legacy service worker is suspected.
- Run npm run check before proposing a merge; use npm run test:live when API access is available. Do not hide connectivity or build failures.
- Work on the agreed editorial development branch in small tested upgrades. Provide a fast-forward Git command for local review; wait for the owner's visual acceptance before the next upgrade. No unapproved merge or deployment.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
