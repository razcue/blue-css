---
capability: ci
---

# Ci

## Purpose
What GitHub checks before a change reaches `master`, so a broken package, style or docs page is
seen on the pull request.

## Requirements

### ci.R1 — Package tests
When a pull request is updated or `master` is pushed, the CI workflow shall run every package's tests on Node 22 and Node 24.

#### ci.R1.S1 — All tests pass @simple
- Given a pull request whose package tests pass
- When the CI workflow runs
- Then the test job is green on Node 22 and on Node 24

#### ci.R1.S2 — One package fails @exception
- Given a pull request that breaks one engine test
- When the CI workflow runs
- Then the test job is red and its log names the failing test

### ci.R2 — Browser tests never skip in CI
If Playwright or its browser is missing while `CI` is set, then the browser test suites shall fail.

#### ci.R2.S1 — Browser missing in CI @exception
- Given `CI=true` and no Playwright browser
- When the cli and preset-reka tests run
- Then they fail and say that the browser is missing

#### ci.R2.S2 — Browser missing on a developer's machine @boundary
- Given `CI` is not set and no Playwright browser
- When the cli tests run
- Then the browser suite is reported as skipped and the rest pass

### ci.R3 — Visual verification
When a pull request is updated or `master` is pushed, the CI workflow shall run `pnpm verify` on every page in `examples/`.

#### ci.R3.S1 — Shaken CSS renders the same @many
- Given the three example pages in light and dark mode
- When the verification job runs
- Then all six comparisons are identical and the job is green

#### ci.R3.S2 — A needed module is shaken away @exception
- Given a change that stops the scanner from detecting `<dialog>`
- When the verification job runs
- Then the job is red and the screenshots can be downloaded from the run

### ci.R4 — Docs build
When a pull request is updated, the CI workflow shall build the docs for `/blue-css/` without publishing them.

#### ci.R4.S1 — Docs break @exception
- Given a pull request that makes the docs build fail
- When the CI workflow runs
- Then the docs job is red and the published site is unchanged

### ci.R5 — Commit messages
When a pull request is updated, the CI workflow shall check each of its commits with commitlint.

#### ci.R5.S1 — Message without a type @exception
- Given a pull request with the commit "Fix button"
- When the CI workflow runs
- Then the commit job is red and shows the rule that failed

#### ci.R5.S2 — Several valid commits @many
- Given a pull request with three valid Conventional Commits
- When the CI workflow runs
- Then the commit job is green

### ci.R6 — Packed package
When a pull request is updated or `master` is pushed, the CI workflow shall install the packed npm package in projects outside the repository and build them.

#### ci.R6.S1 — A file is missing from the package @exception
- Given a change that leaves the Vite plugin out of the published files
- When the CI workflow runs
- Then the packed package job is red
