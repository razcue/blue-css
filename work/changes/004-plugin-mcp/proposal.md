---
id: 004-plugin-mcp
status: done
merged: 2026-12-31
---

# Claude plugin and MCP server

## Why
AI models do not know Blue CSS: they add classes, use `<div>` for buttons and guess attributes. A
plugin with five skills, and an MCP server any AI client can use, give them the docs and a way to
check the HTML they write.

## What changes
- In: `blue-css mcp`, an MCP server inside the npm package; a Claude plugin in this repository with
  the skills `html`, `setup`, `build`, `check` and `migrate`; a docs page about both, in English and
  Spanish; version 0.2.0.
- Out: a hosted MCP server; a listing in Anthropic's plugin directory; hooks, agents and commands;
  skills for other AI clients (they get the MCP server).

| Skill | What it does |
|---|---|
| `html` | writes semantic, accessible HTML that Blue CSS styles without classes |
| `setup` | adds Blue CSS to a project: Vite, Nuxt or the command line, alone or next to Tailwind/shadcn |
| `build` | builds a page or a screen from a description, starting from the closest recipe |
| `check` | reviews pages: HTML problems, then `blue-css doctor` for styles that were not shipped |
| `migrate` | moves a page from Tailwind, Bootstrap or its own CSS to semantic HTML |

| MCP tool | What it returns |
|---|---|
| `list-pages` | the docs pages, with a description of each |
| `get-page` | one page as Markdown |
| `check-html` | for a piece of HTML: the Blue styles it uses and its problems, each with the fix |

## Hosting: none
The server runs on the user's computer, started by the AI client with `npx`. Compared with a hosted
one (Cloudflare, AWS Amplify, or Vercel as in agent-kit):
- nothing to deploy, pay for or watch, and no limits;
- the docs match the package version, and the HTML stays on the user's computer;
- it does not work in claude.ai on the web or phone, which only connect to hosted servers. A hosted
  one can be added later with the same tools.

## Capabilities
- `mcp` — new: what AI clients can ask Blue CSS.
- `plugin` — new: what the Claude plugin offers and how it is installed.
- `package` — changed: the archive also contains the docs that the MCP server reads.

## Assumed business rules
- The server runs locally from the npm package; nothing is hosted.
- The plugin is installed from this repository, which becomes its own marketplace, as in agent-kit.
- Plugin and package always have the same version and are released together.
- The MCP tools only read: they never write files and never use the network.
- `migrate` works on one page at a time and asks before removing CSS files or dependencies.
- Skills and MCP docs are in English only; Claude still answers in the user's language.

## Open questions
- [x] Q1 Are the rules above right? → yes, with the local server and `parse5`, approved 2026-12-31

## Links
- Order: 001-ci, 002-package, 003-docs-i18n (done) → this
- Model: `~/WebstormProjects/agent-kit/plugin`
