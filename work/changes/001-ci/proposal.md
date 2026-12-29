---
id: 001-ci
status: done
merged: 2026-12-29
---

# Continuous integration

## Why
The only workflow deploys the docs. Package tests never run on GitHub, and the browser suites
(`blue-css doctor`, the reka-ui playground) skip silently when Playwright is missing. The move to
the single `@razcue/blue-css` package needs a safety net first.

## What changes
- In: `.github/workflows/ci.yml` with parallel jobs (tests, visual verification, docs build, commit
  messages on pull requests); Playwright as a root dev dependency; a missing browser fails in CI.
- Out: npm release workflow (002-package), plugin and MCP deploy (004-plugin-mcp), changes to `pages.yml`.

## Capabilities
- `ci` — new: what is checked on every push and pull request.

## Assumed business rules
- Node 22 and 24 are tested. Node 20 is dropped: nuxt 4.6.4 needs ^22.22.3 || ^24.15 || >=26, and
  commitlint 21 needs >=22.12. `engines.node` in the root moves from >=20 to >=22.
- CI runs on every pull request and on pushes to `master`.
- Commit messages are checked on pull requests only; history before agent-kit is not checked.

## Open questions
- [x] Q1 Are the three rules above right? → yes, approved 2026-12-29

## Links
- Follow-ups, in order: 002-package (`@razcue/blue-css`, release) · 003-docs-i18n (en + es) ·
  004-plugin-mcp (five skills, MCP server)
