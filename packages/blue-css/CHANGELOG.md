# Changelog

While the version is 0.x, a minor release may contain breaking changes.

## 0.1.2

- Fix: the help text (`<small>`) of an invalid field is red, as documented. It stayed gray. It works
  inside the `<label>`, after the field or after the label, with `aria-invalid="true"` and after the
  browser finds the value invalid.

## 0.1.1

No code changes. First version published from GitHub Actions, so npm shows the commit and workflow
that built it.

## 0.1.0

First release.

- Classless styles for semantic HTML, ARIA widgets and a small `data-*` vocabulary.
- Tree-shaking against your build output: Vite plugin (`/vite`), Nuxt module (`/nuxt`) and the
  `blue-css` command (`build`, `full`, `scan`).
- `blue-css doctor` finds elements whose styles were not shipped.
- Preset for reka-ui primitives (`/preset-reka`).
