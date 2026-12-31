---
capability: package
---

# Package

## Purpose
What a developer installs from npm and how each integration is imported.

## Requirements

### package.R1 — One install for every integration
The `@razcue/blue-css` package shall provide the engine, the Vite plugin, the Nuxt module, the reka-ui preset and the `blue-css` command.

#### package.R1.S1 — Vite app @simple
- Given a Vite app outside this repository with the packed package installed
- When it adds the plugin from `@razcue/blue-css/vite` and builds
- Then the built HTML links a tree-shaken `blue-<hash>.css`

#### package.R1.S2 — Nuxt app @one
- Given a Nuxt app outside this repository with the packed package installed
- When it lists `@razcue/blue-css/nuxt` in `modules` and builds
- Then every rendered page links `_nuxt/blue.<hash>.css`

#### package.R1.S3 — reka-ui preset by name @interface
- Given a config with `presets: ['@razcue/blue-css/preset-reka']`
- When the stylesheet is built from an app that imports only Select
- Then it contains the select styles and no accordion styles

#### package.R1.S4 — Command line @interface
- Given a project with the package installed
- When `npx blue-css build dist -o dist/blue.css` runs
- Then the stylesheet is written and the command exits 0

### package.R2 — Ready-made stylesheet
The `@razcue/blue-css` package shall contain `dist/blue.css` and `dist/blue.min.css` built from the same version.

#### package.R2.S1 — Import without a build @simple
- Given an installed package
- When a project imports `@razcue/blue-css/blue.css`
- Then it gets the full stylesheet with that version in its banner

#### package.R2.S2 — Packing from a clean checkout @boundary
- Given a checkout without a `dist` folder
- When the package is packed
- Then the archive contains both stylesheets

### package.R3 — Only the needed framework
If a supported framework is not installed, then the `@razcue/blue-css` package shall still install and run its other integrations.

#### package.R3.S1 — Command line only @zero
- Given a project with none of the three frameworks
- When the package is installed and `blue-css build` runs
- Then there is no missing-peer error and the stylesheet is written

### package.R4 — Published files
The published archive shall contain only source, styles, types, the docs for the MCP server, README, changelog and license.

#### package.R4.S1 — No tests or playgrounds @exception
- Given the packed archive
- When its files are listed
- Then no test, fixture, playground or config file is in it
