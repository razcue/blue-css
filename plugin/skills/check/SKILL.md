---
name: check
description: Review pages of a project that uses Blue CSS (@razcue/blue-css) for wrong or inaccessible HTML, unnecessary classes and styles missing from the build. Use when the user asks to check, review or audit their Blue CSS pages, or when an element has no styles in production but looks right in development.
---

# Check pages that use Blue CSS

Report what you find; change files only if the user asked for fixes.

## 1. The HTML

Pass each page or template to the `check-html` tool. For JSX, or pages assembled from many components,
use the built HTML. Then look for what the tool cannot see:

- headings that skip a level, or more than one `<h1>`;
- `alt` texts, labels and link texts that say nothing ("image", "click here");
- classes and CSS that repeat what Blue CSS already does;
- a wrapper between the app's root and its `<header>`, `<main>` or `<footer>`, which breaks the layout.

## 2. The styles that ship

The build only keeps the styles it finds. Markup that appears at runtime (CMS, Markdown, `v-html`) can
end up without styles. After a production build:

```bash
npx blue-css doctor dist
npx blue-css doctor http://localhost:3000 --crawl
```

The first form is for static output, the second for a running server. It needs Playwright; if it is
missing, ask before installing it. Missing modules go in `safelist`, in the Vite, Nuxt or
`blue.config.mjs` options. Details: `/integrations/doctor`.

It only sees what is on the page when it loads: menus and dialogs created by a click are not checked.
Say so when the project has them.

## 3. The report

Order the findings by effect on people: what blocks someone first, missing styles next, cleanup last.
For each one give the file and line, the problem and the corrected markup. If there is nothing to fix,
say so and what you checked.
