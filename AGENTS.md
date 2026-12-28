# SAS Web — Repository instructions

- Keep WordPress as the sole authoritative content source. Read public REST only unless the owner explicitly approves a separate write task.
- Never commit credentials, tokens, admin exports, private user data, or raw bulk API responses. This repository is public.
- Do not modify production WordPress, DNS, VPS, or deploy without explicit approval and a validated rollback plan.
- Preserve /post/{id} and test legacy category paths. Keep WordPress API, media, and admin routes reachable during future migration.
- Default to server-rendered HTML. Do not convert the site to a client-only SPA. Cache sanely, validate responses, sanitize HTML on the server, preserve source dates and publisher attribution.
- Read docs/ARCHITECTURE.md and docs/SAS-Web-Discovery-V1.md before architectural changes.
- Design Arabic-first RTL, mobile-friendly, accessible. Use actual site content, no fabricated articles or product categories. Treat prototype branding as temporary.
- Run npm run check before proposing a merge; use npm run test:live when API access is available. Do not hide connectivity or build failures.
- Work on a development branch; review before merging. No unapproved deployment.
