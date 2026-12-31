# Tasks — Claude plugin and MCP server

- [x] T1 (mcp.R2) `check-html` with parse5, and its tests
- [x] T2 (mcp.R1, R3, R4) `blue-css mcp`, the packaged docs, and tests with the official client
- [x] T3 (plugin.R1, R2, R4) the plugin, its five skills and their tests
- [x] T4 (plugin.R5) release check for the plugin's version
- [x] T5 docs page in English and Spanish, READMEs, changelog, version 0.2.0
- [x] T6 Claude sessions with the plugin, full checks, preflight
  - evidence: package tests 96 passed, packed package and plugin 13 passed, docs tests 14 passed, `verify` identical, docs build checked
- [x] T7 after the release: install the plugin from GitHub, MCP server from npm, then merge the specs
  - evidence: 2026-12-31, plugin 0.2.0 installed from `razcue/blue-css`; its server, started by `npx` from npm, answered the official client and a Claude session; docs pages live

## Verification
Claude sessions: Claude Code 2.1.358 with Opus 5.6, small projects outside the repository, the plugin loaded from this
folder and its server started from the repository, because 0.2.0 was not on npm yet.

| Scenario | Evidence (test or check) | Result |
|----------|--------------------------|--------|
| mcp.R1.S1 | `packages/blue-css/test/mcp/server.test.js`; `scripts/release/package.test.mjs` | ✅ |
| mcp.R1.S2 | `packages/blue-css/test/mcp/server.test.js` | ✅ |
| mcp.R1.S3 | `packages/blue-css/test/mcp/server.test.js`: any connection ends the server | ✅ |
| mcp.R2.S1 | `packages/blue-css/test/mcp/check-html.test.js`: every HTML example of the docs too | ✅ |
| mcp.R2.S2 | `packages/blue-css/test/mcp/check-html.test.js` | ✅ |
| mcp.R2.S3 | `packages/blue-css/test/mcp/check-html.test.js` | ✅ |
| mcp.R2.S4 | `packages/blue-css/test/mcp/check-html.test.js` | ✅ |
| mcp.R3.S1 | `packages/blue-css/test/mcp/server.test.js`: runs without permission to write | ✅ |
| mcp.R4.S1 | `packages/blue-css/test/mcp/server.test.js` | ✅ |
| mcp.R4.S2 | `packages/blue-css/test/mcp/server.test.js` | ✅ |
| package.R4.S1 | `scripts/release/package.test.mjs` | ✅ |
| plugin.R1.S1 | installed from GitHub in an empty Claude configuration: five skills; the server from npm connected in a session | ✅ |
| plugin.R1.S2 | `scripts/plugin.test.mjs`; `claude plugin validate . --strict` passes | ✅ |
| plugin.R2.S1 | `scripts/plugin.test.mjs` | ✅ |
| plugin.R2.S2 | `scripts/plugin.test.mjs` | ✅ |
| plugin.R3.S1 | Claude session: sign-up form with labels, no classes or CSS, no problems in `check-html`; its build links the styles | ✅ |
| plugin.R3.S2 | Claude session: package and plugin added, build ships 5 of 22 modules | ✅ |
| plugin.R4.S1 | Claude session: migrated page without problems, the other page unchanged | ✅ |
| plugin.R4.S2 | Claude session: kept the four rules the other page uses and named the page | ✅ |
| plugin.R5.S1 | `scripts/release/check.test.mjs` | ✅ |
