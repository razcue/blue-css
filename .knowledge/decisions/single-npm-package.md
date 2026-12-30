---
name: single-npm-package
title: One npm package with subpath imports
type: decision
status: active
tags: [npm, package, release, exports]
summary: Everything ships as @razcue/blue-css with subpaths (/vite, /nuxt, /preset-reka) and the blue-css command; no separate packages or @blue-css scope.
---

**Decision** (2026-12-29, owner): one package under the owner's existing npm scope replaces six planned `@blue-css/*` packages.

- **Why**: one install, one version and one release; no new npm organisation.
- **Cost**: Vite-only and command-line users also install `@nuxt/kit`. It never reaches the browser.
- **Apply**: a new integration is a folder in `packages/blue-css/src/` plus an `exports` entry; its framework is an optional peer.
