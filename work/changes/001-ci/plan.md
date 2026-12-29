# Plan — Continuous integration

## Changes
| Area | File | Change |
|------|------|--------|
| CI | `.github/workflows/ci.yml` | Jobs: test (Node 22, 24), visual verification, docs, commits |
| Tests | `packages/cli/test/browser.js` | `browserSkip()`: skip locally, throw in CI; used by cli and preset-reka |
| Verification | `scripts/verify.mjs` | Also opens each dialog and popover: closed ones hid a missing module |
| Root | `package.json` | `playwright` dev dependency, Node >=22 |

## Risks
- Screenshots of opening overlays are timing-sensitive: `settle()` waits for finite animations first.
- Newer action majors than `pages.yml` uses; first proven by the first run on GitHub.
