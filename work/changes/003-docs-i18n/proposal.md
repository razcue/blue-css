---
id: 003-docs-i18n
status: done
merged: 2026-12-31
---

# Docs in English and Spanish

## Why
The docs are English only. Spanish-speaking developers should get the same site, with the same
language setup as the owner's agent-kit docs.

## What changes
- In: every page in both languages under `/en/…` and `/es/…`, a language button, a root page that
  picks the language, redirects from today's addresses, Spanish text in the page components, and a
  test that finds missing or outdated translations.
- Out: a Spanish README, RFC or changelog; other languages; CLI messages; plugin and MCP (004).

| Today | After |
|---|---|
| `/blue-css/` | sends the visitor to `/blue-css/en` or `/blue-css/es` |
| `/blue-css/recipes/forms` | redirects to `/blue-css/en/recipes/forms` |
| — | `/blue-css/es/recipes/forms` |

23 pages, about 6,200 English words. New dependency, docs only: `@nuxtjs/i18n`, which Docus needs
for several languages. The npm package does not change, so there is no release.

Added on request, 2026-12-30: Umami page views (docs.R8) and link previews that work (docs.R9).
Umami was removed the same day: the owner keeps it on the portfolio only.

## Capabilities
- `docs` — new: what the documentation site offers its readers.

## Assumed business rules
- The root page follows the browser's language: Spanish gets `/es`, everything else gets `/en`.
- Today's addresses keep working as redirects to the English page.
- English is the source. Changing an English page without updating its Spanish one fails the tests,
  which also stops the docs from being published.
- Code blocks are identical in both languages, including the text inside the live examples.
  Everything around them is translated.
- Spanish is neutral and uses "tú", as in the agent-kit docs. Page addresses stay in English.
- `llms.txt` and `llms-full.txt` list the English pages only, so agents do not read everything twice.

## Open questions
- [x] Q1 Are the rules above right? → yes, approved 2026-12-30

## Links
- Order: 001-ci, 002-package (done) → this → 004-plugin-mcp
- Model: `~/WebstormProjects/agent-kit/site`
