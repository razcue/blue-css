---
name: html
description: Write or edit HTML, Vue, JSX or other templates in a project that uses Blue CSS (@razcue/blue-css), the classless framework. Use before adding or changing any markup there, such as forms, tables, cards, navigation, dialogs, tabs or page layouts, and when the user asks how to mark something up for Blue CSS or for semantic, accessible HTML.
---

# HTML for Blue CSS

Blue CSS styles elements, ARIA roles and page structure. The right element gives the look, the
keyboard support and the accessibility together, so choosing it is the whole job.

## Steps

1. Find the closest recipe: `list-pages`, then `get-page` (both from the `blue-css` MCP server).
   Copy its structure instead of inventing one.
2. Write the markup with the rules below.
3. Pass it to the `check-html` tool and fix every problem. For JSX, send the HTML it renders.

## Rules

- **No classes, no `style`, no new CSS** for anything Blue CSS covers. If something looks wrong, look
  for a better element first. In a project that also uses Tailwind, a utility for a one-off
  adjustment is fine.
- **Native element first**, ARIA role second, `data-*` attribute last.
- **Do not invent attributes.** These are all of them; the default look needs none:

| Attribute | Values |
|---|---|
| `data-variant` on buttons | `secondary` `outline` `ghost` `destructive` `link` |
| `data-variant` on badges | `secondary` `outline` `destructive` `success` `warning` |
| `data-variant` on alerts | `destructive` `success` `warning` `info` |
| `data-size` on buttons | `sm` `lg` `icon` |
| `data-badge` | no value, on any inline element |
| `data-layout` | `grid` `row` `stack` `split`, on any container |
| `data-blue="off"` | leaves an element and its content without Blue CSS |

## Which element

| To show | Write |
|---|---|
| Something that acts | `<button>`; `type="button"` inside a form unless it submits |
| Something that goes to a page | `<a href>`; with `role="button"` to look like a button |
| A card | `<article>` with `<header>`, content and `<footer>` for actions |
| A page title with actions | `<header>` in `<main>`: `<hgroup>` for the texts, `<menu>` for the buttons |
| A field | `<label>` around the control, then `<small>` for help or the error |
| An on/off setting | `<input type="checkbox" role="switch">` |
| A message | `role="note"`, `role="status"` (result) or `role="alert"` (urgent), with `<strong>` as title |
| A modal | `<dialog>` opened with `showModal()` |
| A floating panel | `popover`, opened by a button with `popovertarget` |
| Questions and answers | `<details>` with the same `name` |
| Rows of data | `<table>` in a `<figure>`, with `<caption>` and `<th scope="col">` |
| Terms and values | `<dl>` |
| Loading | `aria-busy="true"` on the button or the empty region |
| The current page in a menu | `aria-current="page"` |

## Page structure

`<header>`, `<aside>`, `<main>` and `<footer>` as direct children of the same element (`<body>` or the
app's root) form the layout. An `<aside>` there is the sidebar. Do not put a wrapper between them.

```html
<header>
  <a href="/">Acme</a>
  <nav aria-label="Main">
    <ul>
      <li><a href="/customers" aria-current="page">Customers</a></li>
      <li><a href="/invoices">Invoices</a></li>
    </ul>
  </nav>
</header>
<main>
  <header>
    <hgroup>
      <h1>New customer</h1>
      <p>They get an email to confirm the account.</p>
    </hgroup>
  </header>
  <form>
    <fieldset data-layout="grid">
      <label>First name <input name="first" autocomplete="given-name" required></label>
      <label>Last name <input name="last" autocomplete="family-name" required></label>
    </fieldset>
    <label>
      Email
      <input type="email" name="email" autocomplete="email" aria-describedby="email-help" required>
      <small id="email-help">We only use it for invoices.</small>
    </label>
    <button type="submit">Create customer</button>
  </form>
</main>
```

## Accessibility that no element gives you

- Headings go in order, and each page has one `<h1>`.
- A button with only an icon needs `aria-label`. An image needs `alt`, empty if it is decoration.
- For an error, set `aria-invalid="true"` on the field and point `aria-describedby` to its `<small>`.
- Use the right `type`, `name` and `autocomplete` on fields. A placeholder is not a label.
- Tabs, menus and comboboxes need keyboard behavior. Use the project's headless library (reka-ui,
  Radix…) and let Blue CSS style the roles it renders.
