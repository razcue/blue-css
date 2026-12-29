---
name: commit-style
title: Commit message style
type: rule
status: active
tags: [git, commit, commitlint]
summary: English Conventional Commits; scopes are package names (core, engine, cli, vite, nuxt, preset-reka) or docs; body says why, bullets for several areas.
---

- **Language**: English, imperative subject. Commits before agent-kit have no type prefix; every new one does.
- **Scope**: the package folder (`core`, `engine`, `cli`, `vite`, `nuxt`, `preset-reka`) or `docs`; none when the change spans the repo.
- **Body**: one short paragraph with the reason, then bullets when several areas change. Name commands, files and attributes in full (`data-variant`, `pnpm docs:pages`).
- **Why**: the history is the only changelog so far, so a reader must understand a change without its diff.
