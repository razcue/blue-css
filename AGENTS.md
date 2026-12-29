# blue-css

Classless CSS framework for solo developers building MVPs: it styles semantic, accessible HTML
and ships only the styles the built output uses. pnpm workspace: `packages/` (core, engine, cli,
vite, nuxt, preset-reka), `docs/` (Docus site), `examples/`. Design and roadmap: `RFC.md`.

## Rules

<!-- Project invariants only, ≤ 15 lines. Details, concepts and decisions go to .knowledge/. -->

<!-- agent-kit:start -->

## Agent setup (agent-kit)

<!-- Managed by `npx @razcue/agent-kit init` — change agent-kit.json answers by re-running it. -->

- Profile (`agent-kit.json`): technical, replies in English, method `sdd`, git flow `read-only` (enforced by a hook).
- Lanes: **Answer** (read-only) · **Fast-track** (`feature` skill: ≤3 files, no schema/permission/money change) · **Spec** (`spec` skill: everything else, approved before code). Work files in `work/` (map: `work/README.md`).
- Specs: living specs `work/specs/<capability>/spec.md` are the source of truth (EARS + Given/When/Then + ZOMBIES); spec-lane changes merge into them.
- Knowledge: `.knowledge/<scope>/` (business, env, decisions, ux, stack; `local/` is private) plus global stack/meta/ux from agent-kit. Only summaries load at session start; open entries on demand. Record facts with `knowledge`, decisions with `decide`. Don't restate knowledge in this file.
- Scripts: search before writing, document every kept one (`scripts` skill). Kept: `scripts/<area>/` (index in `scripts/README.md`); throwaway: `.agent-kit/scratch/` (gitignored).
- Commits: Conventional Commits (`type(scope): subject`, ≤ 72 chars), checked by commitlint, in the style learned in `.knowledge/stack/commit-style.md` — write them with the `commit-conventional` skill.
- Resume: each session starts with the last checkpoint and the active work (`work/`); scenarios are traced to tests (the scenario id starts the test name).
- Before a merge: `preflight` skill. Now and then: `retro` skill to turn repeated corrections into rules.
<!-- agent-kit:end -->
