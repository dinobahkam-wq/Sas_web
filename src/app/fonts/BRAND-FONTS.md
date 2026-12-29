# SAS brand fonts — original sources and approval

The platform owner explicitly confirmed that both families are licensed for SAS's use and instructed us to reuse the files already in the previous repository on 29 December 2026. This is an owner authorization, not an independent legal determination or a new license grant.

- Source: [dinobahkam-wq/SAS_Platform — Tajarib Taweel](https://github.com/dinobahkam-wq/SAS_Platform/tree/main/public/fonts/tajarib-taweel) and [Thmanyah Sans](https://github.com/dinobahkam-wq/SAS_Platform/tree/main/public/fonts/thmanyah-sans).
- Original source trees: `48481164447ddcacc0dface1bdb7935d3eb71ff2` (Tajarib) and `4d993275f1bebe66f859c917f7cecd9bc0f36cce` (Thmanyah).
- Source notices are preserved unchanged: [Tajarib notice](tajarib-taweel/about_this_font.txt) says the license was unclear to its distributor; [Thmanyah notice](thmanyah-sans/free_no_change.txt) states it is free but restricts editing or reproduction without designer approval. No assertion is made that these notices themselves grant broader rights. Use within SAS relies on the owner's confirmation. Keep original notices and author links.
- The five actual weights of each family (300, 400, 500, 700, 900) are original OTF files with Arabic coverage, used unmodified. Git blob hashes are recorded and verified in `tests/brand-fonts.test.ts`.
- `next/font/local` bundles assets for both development and production, with no external download at runtime. Noto Sans Arabic retains its original OFL license as the fallback. No font format conversion, renaming of the original files, or removal of source notices.
