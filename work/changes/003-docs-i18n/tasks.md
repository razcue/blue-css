# Tasks — Docs in English and Spanish

- [x] T1 (docs.R1, R5) language setup, English pages moved, component texts
- [x] T2 (docs.R1.S3, R4, R5.S2) translation check and its tests
- [x] T3 (docs.R2, R3) root page and redirects
- [x] T4 (docs.R1.S1, R5) the 23 pages in Spanish
- [x] T5 (docs.R1.S1, R6, R7) built-site check
- [x] T6 browser pass, docs README, preflight
  - evidence: docs tests 13 passed, package tests 67 passed, packed package 8 passed, `verify` identical
- [x] T8 (docs.R8) Umami page views; the language cookie of `@nuxtjs/i18n` turned off
  - evidence: Chromium on the built site as `razcue.github.io`, requests to Umami caught: one view per page, no cookies
- [x] T9 (docs.R9) link previews: images were never built, because the live-example stylesheet had the same folder as the base path
  - evidence: 46 images built (live site before: 404); docs tests 14 passed
- [x] T7 live site after the push, then merge the specs
  - evidence: 2026-12-30, 46 pages answer 200 with their image and one analytics script; root, earlier addresses, 404 page, language button, author link and sitemap checked in a browser; no cookies

## Verification
Browser pass: Chromium on the built site, served like GitHub Pages.

| Scenario | Evidence (test or check) | Result |
|----------|--------------------------|--------|
| docs.R1.S1 | `docs/scripts/check-site.mjs`: 23 pages per language; removing one fails it | ✅ |
| docs.R1.S2 | browser pass: button on `/en/recipes/forms` opens `/es/recipes/forms` | ✅ |
| docs.R1.S3 | `docs/scripts/translations.test.mjs` | ✅ |
| docs.R2.S1 | `docs/scripts/site-base.test.mjs`; browser pass with es-MX | ✅ |
| docs.R2.S2 | `docs/scripts/site-base.test.mjs`; browser pass with fr-FR | ✅ |
| docs.R2.S3 | browser pass without JavaScript opens `/en` | ✅ |
| docs.R3.S1 | `docs/scripts/check-site.mjs`; browser pass | ✅ |
| docs.R3.S2 | browser pass: `/recipes/forms#choices` scrolls to the section | ✅ |
| docs.R3.S3 | `docs/scripts/site-base.test.mjs`; browser pass | ✅ |
| docs.R4.S1 | `docs/scripts/translations.test.mjs` | ✅ |
| docs.R4.S2 | `docs/scripts/translations.test.mjs` | ✅ |
| docs.R5.S1 | browser pass: no English interface text on six Spanish pages | ✅ |
| docs.R5.S2 | `docs/scripts/translations.test.mjs`; `docs/scripts/check-site.mjs` | ✅ |
| docs.R6.S1 | `docs/scripts/check-site.mjs`: canonical and hreflang on all 46 pages | ✅ |
| docs.R6.S2 | `docs/scripts/check-site.mjs`: sitemap lists the 46 pages | ✅ |
| docs.R7.S1 | `docs/scripts/check-site.mjs`: `llms.txt`; by hand: 23 English pages in `llms-full.txt` | ✅ |
| docs.R8.S1 | `docs/scripts/check-site.mjs`: once on each of the 46 pages | ✅ |
| docs.R8.S2 | browser pass: two links and Back count one view each, with the new address | ✅ |
| docs.R8.S3 | browser pass on another domain sends nothing; no script in `nuxt dev` | ✅ |
| docs.R9.S1 | `docs/scripts/check-site.mjs`: six tags and a built image on the 46 pages | ✅ |
| docs.R9.S2 | `docs/scripts/site-base.test.mjs`; `docs/scripts/check-site.mjs`: root and 22 redirects | ✅ |
