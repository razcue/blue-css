---
name: setup
description: Add Blue CSS (@razcue/blue-css) to a project or fix its installation, in Vite, Nuxt, any other build or plain HTML, alone or next to Tailwind CSS, shadcn or reka-ui. Use when the user wants to install, configure or theme Blue CSS, or when a page has no Blue CSS styles after installing it.
---

# Set up Blue CSS

1. **Look at the project first**: framework, package manager (from the lockfile), Node version (22.12
   or later), and whether it already has Tailwind, shadcn or reka-ui.
2. **Read the page for that case** with `get-page`, and follow it instead of memory:

| Project | Page |
|---|---|
| Nuxt | `/integrations/nuxt` |
| Vite | `/integrations/vite` |
| Any other build (Astro, Next.js, Eleventy…) | `/integrations/cli` |
| No build | `/getting-started/installation` |
| With Tailwind or shadcn | also `/getting-started/tailwind-and-shadcn` |
| With reka-ui | also `/integrations/reka-ui` |

3. **Install it as a development dependency** with the project's package manager, and add the
   integration:

```js
// vite.config.js
import blue from '@razcue/blue-css/vite'

export default defineConfig({ plugins: [blue()] })
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({ modules: ['@razcue/blue-css/nuxt'] })
```

   For any other build, run the command after the framework's build and link the file from the pages:

```bash
npx blue-css build dist -o dist/blue.css --report
```

4. **With Tailwind**, declare the layer order once, before the import, and turn off Blue's reset
   (`reset: false`, or `--no-reset`):

```css
@layer theme, base, blue, components, utilities;
@import "tailwindcss";
```

5. **Check that it works**: run the production build. The integration logs how many modules shipped;
   the built page links the stylesheet. Report that line to the user.

## Rules

- Do not remove or rewrite the project's CSS. Moving pages to Blue CSS is the `migrate` skill.
- Existing CSS that styles bare elements (`button {}`, `input {}`) beats Blue CSS, because it is
  outside any layer. Tell the user which rules do that instead of deleting them.
- Theme with the variables in `/reference/tokens`. An existing shadcn theme already applies.
- Content that only exists at runtime (CMS, Markdown, `v-html`) is not in the build. Add its modules
  to `safelist`; the `check` skill finds which.
