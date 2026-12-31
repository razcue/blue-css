# Blue CSS

**Write good HTML. Ship no CSS.**

A classless CSS framework for solo developers building MVPs. It styles semantic, accessible HTML
(app shells, forms, tables, cards, dialogs, tabs, menus) and ships only the styles your build
output uses. It works alongside Tailwind CSS and shares shadcn's theme variables.

```bash
npm install -D @razcue/blue-css
```

**Nuxt**

```ts
export default defineNuxtConfig({ modules: ['@razcue/blue-css/nuxt'] })
```

**Vite**

```js
import blue from '@razcue/blue-css/vite'

export default defineConfig({ plugins: [blue()] })
```

**Any other build**, after it finishes:

```bash
npx blue-css build dist -o dist/blue.css --report
```

**No build**

```html
<link rel="stylesheet" href="https://unpkg.com/@razcue/blue-css/dist/blue.min.css">
```

Styles for [reka-ui](https://reka-ui.com) primitives: add `presets: ['@razcue/blue-css/preset-reka']`.

**AI agents**: a [Claude Code plugin](https://razcue.github.io/blue-css/en/integrations/ai-agents), and
`npx @razcue/blue-css mcp` for any other client: the docs and an HTML check, on your computer.

Needs Node 22.12 or later. Vite, Nuxt and reka-ui are optional.

[Documentation](https://razcue.github.io/blue-css/) ·
[Changelog](https://github.com/razcue/blue-css/blob/master/packages/blue-css/CHANGELOG.md) · MIT
