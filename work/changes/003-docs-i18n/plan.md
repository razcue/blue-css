# Plan — Docs in English and Spanish

## Approach
Docus supports languages through `@nuxtjs/i18n`: one content folder per language, always prefixed.

- `docs/content/{en,es}/…`: today's pages move to `en`; internal links get their language prefix.
- `docs/nuxt.config.ts`: i18n module, `en` and `es`, `llms` sections with the English collections only.
- `docs/app/composables/useText.ts`: a component's texts per language. All components with visible
  text use it. `LanguageSelect.vue` replaces the Docus one, which is named by a flag emoji only.
- `docs/scripts/translations.mjs`: each Spanish page records a hash of its English source
  (`sourceHash`, as in agent-kit). `check` finds missing, outdated and orphan pages, different code
  and links that leave the language; `stamp` records the hash after translating.
- `docs/scripts/site-base.mjs`: also writes the root page and a redirect for each earlier address.
- `docs/scripts/check-site.mjs`: checks the built site, as the last step of `generate:pages`, so CI
  and the publishing workflow both run it.

## Risks
- GitHub Pages has no server redirects: they are small HTML pages (meta refresh plus script).
- An English edit now needs its Spanish page too; `docs/README.md` explains the steps.
