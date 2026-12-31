---
capability: plugin
---

# Plugin

## Purpose
What the Blue CSS plugin adds to Claude Code and how it is installed.

## Requirements

### plugin.R1 — Install from this repository
The repository shall be a plugin marketplace that offers the `blue-css` plugin with its five skills and the MCP server.

#### plugin.R1.S1 — Two commands @simple
- Given Claude Code without the plugin
- When the user adds the marketplace `razcue/blue-css` and installs `blue-css`
- Then the skills `html`, `setup`, `build`, `check` and `migrate` are available and the MCP server connects

#### plugin.R1.S2 — Invalid plugin @exception
- Given a change that breaks the plugin's files
- When the checks run
- Then they fail and name the file

### plugin.R2 — Skills that match the package
The plugin's skills shall only use HTML, attributes and commands that this version of Blue CSS supports.

#### plugin.R2.S1 — Examples @many
- Given every HTML example in the skills
- When the tests check them with `check-html`
- Then there are no problems

#### plugin.R2.S2 — Commands and pages @interface
- Given every `blue-css` command and docs page named in the skills
- When the tests look for them
- Then each one exists

### plugin.R3 — Better HTML
When a user asks for a page in a project with Blue CSS, Claude with the plugin shall write HTML without problems in `check-html` and without new CSS or classes.

#### plugin.R3.S1 — Sign-up form @one
- Given a project with Blue CSS and the plugin
- When the user asks for a sign-up form
- Then each field has a label, there are no classes or new CSS, and `check-html` finds no problems

#### plugin.R3.S2 — Project without Blue CSS @zero
- Given a Vite project without Blue CSS
- When the user asks to set it up
- Then the package and the Vite plugin are added, and the build ships only the styles it uses

### plugin.R4 — Safe migration
While migrating, the `migrate` skill shall change one page at a time and ask before removing a CSS file or a dependency.

#### plugin.R4.S1 — Page with Tailwind @one
- Given a page with a form and a table styled with Tailwind
- When the user asks to migrate it
- Then that page is semantic HTML without problems in `check-html`, and the other pages are unchanged

#### plugin.R4.S2 — Shared CSS @exception
- Given a stylesheet that other pages still use
- When a page that uses it is migrated
- Then the stylesheet stays, and Claude says which pages need it

### plugin.R5 — One version
If the plugin and the package have different versions, then the release workflow shall publish nothing.

#### plugin.R5.S1 — Forgotten version @exception
- Given the package at 0.2.0 and the plugin at 0.1.2
- When the tag `v0.2.0` is pushed
- Then the workflow fails, names both versions and publishes nothing
