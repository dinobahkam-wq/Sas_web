---
name: sas-design-toolkit
description: "Use when evaluating or redesigning SAS Web. Coordinates Hallmark, Unslop, Astryx, Hairline and 21st for the original Arabic-first editorial interface without bypassing owner approval."
---

# SAS Design Toolkit V1

Read root AGENTS.md, docs/DESIGN_SYSTEM.md, docs/SAS_WEB_HANDOFF_2026-12-30.md, and docs/SAS_DESIGN_TOOLKIT_V1.md before any design work.

Use the installed upstream skills only for their relevant role. If their local copies are absent, run the project bootstrap with the owner's permission or use the exact pinned source links in the toolkit documentation. Do not report tools as available until verified. Do not apply a generic visual direction automatically.

1. **Audit first:** use Unslop's audit and Arabic RTL reference, and Hallmark's audit/redesign and accessibility guidance. Compare real desktop and mobile screens, not a fabricated reconstruction. If no browser is available, disclose this.
2. **Direction:** propose original editorial directions with rationale for SAS brand and information hierarchy; preserve existing assets, actual source material, source notices, site navigation and functional routes. The owner selects a direction before code changes.
3. **Architecture:** consult Astryx component docs and tokens in the isolated toolkit. Existing SAS tokens and RTL design rules prevail. No new runtime package or theme until the owner approves a specific implementation and its measured impact.
4. **Exploration:** 21st MCP is reference-only until a user authorizes its account connection. Use only properly licensed patterns; never transmit credentials, private source data or raw WordPress exports. Do not copy existing proprietary designs.
5. **Visuals:** Hairline is optional for a single purposeful original graphic, never automatic decoration or a continuous global animation. Evaluate touch and reduced motion.
6. **Validation:** verify 320/390/768/1440px, reading pages, accessibility, navigation, actual article content, SSR and existing tests. Use Hallmark/Unslop as a critic rather than treating marketing-page prescriptions as rules for a news portal.
7. **Deliver:** independent reversible experiment, commit SHA, PowerShell fast-forward instructions, then wait for visual approval. No merge, WordPress write, VPS or deployment.

Installation: node .design-toolkit/bootstrap.mjs ; verification: node .design-toolkit/bootstrap.mjs --verify. The npm sandbox and source pins are not the app runtime.
