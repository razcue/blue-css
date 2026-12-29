# Tasks — Continuous integration

- [x] T1 (ci.R2) browser suites fail in CI without a browser
- [x] T2 (ci.R3) `verify` compares opened dialogs and popovers
  - evidence: 12 clean runs, 0 failed; removing the `tag:dialog` trigger → exit 1
- [x] T3 (ci.R1, ci.R3, ci.R4, ci.R5) `ci.yml`
- [x] T4 first pull request run on GitHub is green, then merge the spec
  - evidence: run 52526755708 (PR #1), five jobs green, no skipped tests

## Verification
A red job is proven by the command exiting 1 locally: no failing run was pushed to GitHub.

| Scenario | Evidence (test or check) | Result |
|----------|--------------------------|--------|
| ci.R1.S1 | GitHub run 52526755708: test (node 22) and test (node 24) green | ✅ |
| ci.R1.S2 | local: core module pointing to a missing file → `pnpm test` exit 1, names the engine tests | ✅ |
| ci.R2.S1 | `packages/cli/test/browser.test.js`; cli suite with an empty browser folder → exit 1 | ✅ |
| ci.R2.S2 | `packages/cli/test/browser.test.js`; same without `CI` → suite skipped, exit 0 | ✅ |
| ci.R3.S1 | GitHub run 52526755708: six comparisons identical; 12 local runs | ✅ |
| ci.R3.S2 | local: `tag:dialog` trigger removed → exit 1; upload step not exercised on GitHub | ✅ |
| ci.R4.S1 | local: same broken module → `pnpm docs:pages` exit 1; the job has no deploy step | ✅ |
| ci.R5.S1 | local: commitlint on `034635c..42a4320` → exit 1, names the rule | ✅ |
| ci.R5.S2 | GitHub run 52526755708: both commits of PR #1 valid | ✅ |
