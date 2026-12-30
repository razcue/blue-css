# Tasks — One npm package: @razcue/blue-css

- [x] T1 (package.R1, R3) merge the packages, optional peers, preset by name
  - evidence: package tests 67 passed, 0 skipped; `verify` six comparisons identical
- [x] T2 (package.R2, R4) `dist` built on pack, published files
- [x] T3 (package.*, ci.R6) packed-package tests and CI job
- [x] T4 (release.R1, R2) tag check and release workflow
- [x] T5 names in docs, README and RFC; docs build passes
- [x] T6 owner publishes 0.1.0 and sets the trusted publisher
  - evidence: npm serves 0.1.0; npm lists the publisher as "Pending validation" until the first workflow publish (deadline 2027-01-01 12:49 UTC)
- [x] T7 (release.*) first release through the workflow, then merge the specs
  - evidence: run 52758369490; first attempt got 403 until the npm trusted publisher allowed `npm publish`

## Verification
| Scenario | Evidence (test or check) | Result |
|----------|--------------------------|--------|
| package.* | `scripts/release/package.test.mjs` (ids in the test names) | ✅ |
| ci.R6.S1 | local: `!src/vite` in `files` → the test command fails | ✅ |
| release.R2.S1 | `scripts/release/check.test.mjs`; `check.mjs v0.2.0` → exit 1, names both | ✅ |
| release.R2.S2 | `scripts/release/check.test.mjs` | ✅ |
| release.R1.S1 | run 52758369490 (tag v0.1.1): npm serves 0.1.1, GitHub release has its changelog section | ✅ |
| release.R2.S3 | run 52753499433 (tag v0.1.0): "already exists on npm: not published again"; GitHub release created | ✅ |
| release.R3.S1 | npm provenance of 0.1.1: commit a52b550, `release.yml`, tag v0.1.1 | ✅ |
