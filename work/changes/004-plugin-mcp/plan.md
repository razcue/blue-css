# Plan — Claude plugin and MCP server

## Changes
| Area | File / object | Change |
|------|---------------|--------|
| MCP | `packages/blue-css/src/mcp/` | server over stdio, three tools, HTML check, docs reader |
| CLI | `packages/blue-css/src/cli/cli.js` | `mcp` command; `--version` read a file that does not exist |
| Docs in the package | `scripts/build-docs.mjs`, `scripts/build-dist.mjs` | English pages as Markdown in `dist/docs.json` |
| Plugin | `.claude-plugin/`, `plugin/` | marketplace, plugin, five skills |
| Release | `scripts/release/check.mjs` | plugin and package versions must match |
| Docs | `docs/content/*/3.integrations/` | AI agents page; `blue-css mcp` in CLI; several pages in Vite |

## Decisions
- [[single-npm-package]]: the server ships in the package, not in one of its own.
- No MCP SDK in the package: three read-only tools need four methods, and the SDK adds 17
  dependencies. The tests connect the official client.
- `check-html` only reports what is wrong for sure. Doubtful cases (heading order, `alt` quality) are
  steps of the `check` skill, so models do not "fix" good HTML.

## Risks
- The plugin names a package version. Between the push and the npm publish, about two minutes, a new
  install cannot start the server. Push the commit and the tag together.
- `migrate` installs Blue CSS for the whole app: the skill says how to keep other pages out.
