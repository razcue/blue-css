---
name: commit-conventional
description: Use BEFORE any git commit and whenever the user asks for a commit message — "commit", "give me a commit message", "commit as WIP", "one commit for all", "save this work", or a spec/feature is done. Runs preflight, writes a Conventional Commit in the project's learned style, checks it with commitlint, then commits within the git flow or hands over the exact command.
---

# Commit — Conventional Commits (commitlint)

Scripts folder: in the session context (`commit.mjs`, `preflight.mjs`).

## 1. Preflight
Run `node <scripts>/preflight.mjs`. Any **violation** (e.g. a `.env` file staged) → stop, report it, and give no commit command until it is resolved. Fix it only if the user agrees; a missing test is written, not waived, unless the user confirms the reason. Mention warnings in one line.

## 2. Style — learn it once
Read `.knowledge/stack/commit-style.md`. If it is missing and the repository has commits, run `git log -20 --format='%s%n%b%n---'` and write that entry (`knowledge` skill, type `rule`): language, scope names in use, body length (none, one line, bullets), and how domain terms are written. From then on follow the entry; never re-read the log for style. If the user corrects a message ("shorter", "English"), update the entry. No commits yet → no entry; use the rules below.

## 3. What goes in
- `git status --short` and `node <scripts>/commit.mjs draft [--staged]` (files grouped by suggested scope, plus a type hint).
- One logical change per commit. If unrelated areas changed, propose separate commits (one per scope) and which files go in each. "One commit for all" → one commit, the body lists the areas.
- **One change among several** ("commit files for 073 only"): `node <scripts>/work.mjs files 073` lists the files that are only its own with the exact command to stage them, the ones shared with other changes, and the unassigned ones. Use that command; never add a shared or unassigned file without asking. For shared files it can split, it also gives a `git apply --cached` command that stages only that change's lines: give both commands, and a commit command without `-a` or file names. A shared file it can't split → say why, and ask: commit both changes together, or the other one first. "Does it stand alone?" → `node <scripts>/work.mjs check 073` runs the project's checks on just those files (it can take a minute: run it when asked, or offer it in one line). Never suggest a stash, a worktree or a WIP commit to separate them.
- **Message for a PR or for several commits** ("message to merge the last 4 commits"): start from `node <scripts>/release.mjs message [range | N]`: its commits, migrations, new variables and production fixes.
- Never commit secrets, `.env*`, `.agent-kit/` or `.knowledge/local/`.

## 4. Write the message
```
type(scope): subject

Body: why the change was needed and what it changes, wrapped at 100.

BREAKING CHANGE: what breaks and how to migrate   ← only when it applies
Refs: #123                                        ← optional
```
- **type**: `feat` · `fix` · `refactor` (no behaviour change) · `perf` · `test` · `docs` · `style` · `build` · `ci` · `chore` · `revert` · **`wip`** (work in progress, e.g. "commit as WIP so I can switch branches"; squash or reword before merging).
- **scope**: the area (`commit.mjs draft` suggests it, the style entry lists the usual ones); omit it when the change spans the project.
- **subject**: imperative, lower-case start, no final period, header ≤ 72 characters. The language and body length follow the style entry.
- Reference the change when there is one (`Change: work/changes/004-…`). Add the trailers your session instructions require.

## 5. Check
`node <scripts>/commit.mjs check "<full message>"` — uses the project's commitlint when installed, else the same rules built in. Fix until it prints ✓. (By hand: `echo "<message>" | npm run -s commitlint`.)

## 6. Commit — by git flow (session context)
- **read-only**: don't run git. Reply with the message and the exact command, e.g. `! git add <files> && git commit -m "<header>" -m "<body>"`.
- **pr**: on a feature branch (the guard blocks commits on main): `git add <files>` then `git commit -m "<header>" [-m "<body>"]`. The git guard checks `-m` messages before git runs; husky checks the rest.
- **trunk**: same, on the main branch.
- Never `--no-verify`, never `--amend` a pushed commit. If a check rejects the message, fix the message.

Report: the commit hash and header, or the message and command the user must run.
