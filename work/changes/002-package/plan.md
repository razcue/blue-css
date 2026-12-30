# Plan — One npm package: @razcue/blue-css

## Changes
| Area | File | Change |
|------|------|--------|
| Package | `packages/blue-css/` | The six packages, as `src/{core,engine,cli,vite,nuxt,preset-reka}` |
| Presets | `src/engine/index.js` | Own presets resolve by name even when run through `npx` |
| Types | `src/nuxt/module.d.ts` | Imports `nuxt/schema`; Nuxt generates the `blue` config types |
| Tests | `scripts/release/package.test.mjs` | Packs, then installs in command-line, Vite and Nuxt projects |
| Release | `scripts/release/check.mjs`, `.github/workflows/release.yml` | Tag check, all CI checks, publish, GitHub release |
| CI | `.github/workflows/ci.yml` | Packed package job; callable from the release workflow |

## Decisions
- [[single-npm-package]]

## Risks
- `release.yml` can only be proven by a real tag, after 0.1.0 is published by hand.
