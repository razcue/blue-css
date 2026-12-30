---
capability: release
---

# Release

## Purpose
How a version of `@razcue/blue-css` reaches npm.

## Requirements

### release.R1 — Publish from a tag
When a tag `v<version>` is pushed, the release workflow shall publish that version to npm and create a GitHub release with its changelog section.

#### release.R1.S1 — Matching tag @simple
- Given version 0.1.1 in `package.json` and a changelog section for it
- When the tag `v0.1.1` is pushed
- Then npm serves 0.1.1 and GitHub shows a release with that section

### release.R2 — No publish without passing checks
If a check fails, then the release workflow shall publish nothing. Checks: package tests, visual verification, tag and changelog.

#### release.R2.S1 — Tag and version differ @exception
- Given version 0.1.1 in `package.json`
- When the tag `v0.2.0` is pushed
- Then the workflow fails, names both versions and publishes nothing

#### release.R2.S2 — Missing changelog section @exception
- Given version 0.1.1 without a changelog section
- When the tag `v0.1.1` is pushed
- Then the workflow fails and publishes nothing

#### release.R2.S3 — Version already on npm @boundary
- Given 0.1.1 is already published
- When its workflow runs again
- Then npm keeps the first one and the run says the version exists

### release.R3 — No stored npm token
The release workflow shall authenticate to npm as a trusted publisher, without a token in the repository's secrets.

#### release.R3.S1 — Provenance @interface
- Given a version published by the workflow
- When its npm page is opened
- Then it shows the source commit and the workflow that built it
