---
status: done
---

# Help text of an invalid field is red

Assumed business rules: none

- [x] The invalid color beats the gray of help text, in the three places a `<small>` can be, with `aria-invalid` and `:user-invalid`
  - evidence: `packages/blue-css/test/core/forms.test.js` failed before, 11 pass after; live example in the built docs is red; `verify` identical
- [x] Version 0.1.2 and its changelog
  - evidence: `node scripts/release/check.mjs v0.1.2` passes
