# Tasks — Continuous integration

- [x] T1 (ci.R2) browser suites fail in CI without a browser
- [x] T2 (ci.R3) `verify` compares opened dialogs and popovers
  - evidence: 12 clean runs, 0 failed; removing the `tag:dialog` trigger → exit 1
- [x] T3 (ci.R1, ci.R3, ci.R4, ci.R5) `ci.yml`
- [ ] T4 first pull request run on GitHub is green, then merge the spec

## Verification
Local evidence; the rows marked ⏳ also need the first run on GitHub (T4).

| Scenario | Evidence (test or check) | Result |
|----------|--------------------------|--------|
| ci.R1.S1 | local: all package tests exit 0 with `CI=true` on Node 22.23.4 and 24.24.0 | ⏳ |
| ci.R1.S2 | not yet run on GitHub; node:test exits 1 on a failure | ⏳ |
| ci.R2.S1 | `packages/cli/test/browser.test.js`; cli suite with an empty browser folder → exit 1 | ✅ |
| ci.R2.S2 | `packages/cli/test/browser.test.js`; same without `CI` → suite skipped, exit 0 | ✅ |
| ci.R3.S1 | local: `verify`, six comparisons identical, 12 runs | ⏳ |
| ci.R3.S2 | local: `tag:dialog` trigger removed → exit 1; download needs GitHub | ⏳ |
| ci.R4.S1 | local: `pnpm docs:pages` builds; a failing build not tried | ⏳ |
| ci.R5.S1 | local: commitlint on `034635c..42a4320` → exit 1, names the rule | ⏳ |
| ci.R5.S2 | local: commitlint on `42a4320..55f5f64` (one commit) → exit 0 | ⏳ |
