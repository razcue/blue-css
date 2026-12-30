# Delta — ci

## ADDED Requirements

### ci.R6 — Packed package
When a pull request is updated or `master` is pushed, the CI workflow shall install the packed npm package in projects outside the repository and build them.

#### ci.R6.S1 — A file is missing from the package @exception
- Given a change that leaves the Vite plugin out of the published files
- When the CI workflow runs
- Then the packed package job is red
