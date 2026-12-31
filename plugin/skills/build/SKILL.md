---
name: build
description: Build a complete page, screen or section with Blue CSS from a description or a picture, for example a dashboard, a sign-in page, settings, a list with a form, or a landing page. Use when the user asks for a new page or interface in a project that uses Blue CSS (@razcue/blue-css), or asks to build something with Blue CSS.
---

# Build a page with Blue CSS

1. **Look at the project**: how it organizes pages and components, and one existing page, to follow
   its layout and naming. If Blue CSS is not installed, use the `setup` skill first.
2. **List what the page needs**: its purpose, the data it shows, the actions, and its empty, loading
   and error states. Ask only what you cannot decide sensibly, in one round.
3. **Start from recipes**. Read the ones that apply with `get-page`:

| Page | Recipes |
|---|---|
| Dashboard | `/recipes/app-shell`, `/recipes/cards-and-layout`, `/recipes/tables` |
| Sign-in, sign-up | `/recipes/forms` |
| List with a form | `/recipes/app-shell`, `/recipes/tables`, `/recipes/overlays` |
| Settings | `/recipes/forms`, `/recipes/aria-widgets` |
| Article, docs | `/recipes/typography` |
| Messages and loading | `/recipes/feedback` |

4. **Write the markup** with the rules of the `html` skill: no classes, no new CSS. If the layout has
   its shell in a shared component, write only what goes inside `<main>`.
5. **Pass it to `check-html`** and fix every problem.
6. **Look at it** when the project can run: narrow and wide, light and dark. Otherwise, say that you
   have not seen it rendered.

Use realistic content, never "Lorem ipsum", and mark in your answer which data is invented.

An empty state, for example, is a sentence and the action that fixes it:

```html
<article>
  <header>
    <h2>No invoices yet</h2>
    <p>Create the first one and it will appear here.</p>
  </header>
  <footer><button type="button">New invoice</button></footer>
</article>
```
