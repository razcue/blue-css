# Blue CSS for Claude Code

Skills and an MCP server for building with [Blue CSS](https://razcue.github.io/blue-css/), the
classless CSS framework.

```
/plugin marketplace add razcue/blue-css
/plugin install blue-css@blue-css
```

| Skill | What it does |
|---|---|
| `html` | Writes semantic, accessible HTML that Blue CSS styles without classes |
| `setup` | Adds Blue CSS to a project: Vite, Nuxt or any other build, alone or next to Tailwind |
| `build` | Builds a page or a screen from a description |
| `check` | Reviews pages: HTML problems and styles that were not shipped |
| `migrate` | Moves a page from Tailwind, Bootstrap or its own CSS to semantic HTML |

The MCP server runs on your computer with `npx` and needs Node 22.12 or later. It only reads the docs
in the npm package and the HTML it is given: it writes no files and sends nothing over the network.
Only `npx` uses the network, to download the package the first time.
