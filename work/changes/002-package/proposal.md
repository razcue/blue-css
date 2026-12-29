---
id: 002-package
status: draft # draft | approved | in-progress | parked | done | dropped
---

# One npm package: @razcue/blue-css

## Why
Nothing is installable: the docs tell people to install six `@blue-css/*` packages that were never
published. One package under the owner's existing scope is simpler to install, version and release.

## What changes
- In: the six packages become one, `packages/blue-css`, published as `@razcue/blue-css`; its README
  and license; a changelog; a release workflow; every import and install command in the docs,
  README, RFC and examples.
- Out: CSS or scanner behaviour, Spanish docs (003), plugin and MCP (004).

| Today | After |
|---|---|
| `@blue-css/engine` | `@razcue/blue-css` |
| `@blue-css/vite` | `@razcue/blue-css/vite` |
| `@blue-css/nuxt` | `@razcue/blue-css/nuxt` |
| `@blue-css/preset-reka` | `@razcue/blue-css/preset-reka` |
| `@blue-css/core/blue.css` | `@razcue/blue-css/blue.css` |
| `@blue-css/cli` | the `blue-css` command, included |

## Capabilities
- `package` — new: what people install and import.
- `release` — new: how a version reaches npm.

## Assumed business rules
- First version is 0.1.0; while in 0.x, a minor version may break things.
- A release starts when the owner pushes a tag `v<version>`; nothing is published on a merge.
- Users need Node 22.12 or later, the versions CI tests.
- vite, nuxt and reka-ui are optional peers. `@nuxt/kit` is a normal dependency, so Vite-only users
  install it too (dev only, never shipped to the browser).
- The old `@blue-css/*` names are dropped without aliases: they were never published.

## Open questions
- [ ] Q1 Are the rules above right? → _answer_

## Links
- Order: 001-ci (done) → this → 003-docs-i18n → 004-plugin-mcp
