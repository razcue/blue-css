---
name: migrate
description: Move an existing page from Tailwind CSS, Bootstrap, another framework or its own CSS to semantic HTML styled by Blue CSS (@razcue/blue-css), one page at a time. Use when the user wants to migrate, convert or simplify a page's markup and remove its classes or CSS in favor of Blue CSS.
---

# Migrate a page to Blue CSS

**One page at a time.** Finish it, show the result, and let the user decide on the next one. Other
pages must look the same as before.

1. **Choose the page** with the user if they did not name one: a simple one first. If Blue CSS is not
   installed, use the `setup` skill, next to the current framework. Blue CSS then reaches every page
   that gets its stylesheet, so put `data-blue="off"` on the `<body>` of the pages not migrated yet.
   Its reset still applies there: compare them too, and use `reset: false` if they change.
2. **Find what the page uses**: its template, the components it shares with other pages, the CSS files
   and the scripts. Scripts and tests that select by class or id stop working when those go away, so
   list them now.
3. **Rewrite by meaning, not by looks.** Ask what each block is, and use the `html` skill for its
   element. Read the closest recipe with `get-page`.

| Before | After |
|---|---|
| `<div class="card">`, `rounded border shadow p-6` | `<article>` |
| `<div class="btn">`, `<a class="btn">` that acts | `<button>` |
| `btn-secondary`, `btn-outline`, `btn-danger` | `data-variant="secondary"`, `"outline"`, `"destructive"` |
| `<span class="badge">` | `<span data-badge>` |
| `<div class="alert alert-danger">` | `role="alert"` with `data-variant="destructive"` |
| `<div class="modal">` | `<dialog>` |
| `<div class="row">`, `grid grid-cols-3 gap-4` | `data-layout="grid"` |
| `flex justify-between` | `data-layout="split"` |
| `flex flex-col gap-4` | nothing in a form or a card; otherwise `data-layout="stack"` |
| `text-xl font-bold`, `text-muted` | the right heading; `<small>` or a `<p>` in a `<header>` |

4. **Keep what is not styling**: ids, `name`, `data-*` used by scripts, event handlers, translations,
   test ids and conditions. Update the selectors you listed in step 2.
5. **Pass the page to `check-html`** and fix every problem.
6. **Compare** with the original if the project can run. Blue CSS has its own look, so expect
   differences in spacing and color; content, order and behavior must be the same.
7. **Report**: what changed, what looks different, and what can be deleted now.

```html [Before]
<div class="card p-4">
  <div class="text-xl font-bold">Invite people</div>
  <input class="form-control" placeholder="Email">
  <div class="btn btn-primary" onclick="invite()">Send</div>
</div>
```

```html
<article>
  <header><h2>Invite people</h2></header>
  <form onsubmit="invite(event)">
    <label>Email <input type="email" name="email" autocomplete="email" required></label>
    <button type="submit">Send</button>
  </form>
</article>
```

## Removing the old CSS

- Search the whole project before removing a rule, a stylesheet or a class. If another page still uses
  it, leave it and say which page needs it.
- **Ask before deleting a CSS file or uninstalling a dependency**, even when nothing seems to use it.
- Components shared with other pages: ask whether to change them for every page or make a copy.
