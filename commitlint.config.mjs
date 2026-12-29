// Conventional Commits: type(scope): subject — checked on every commit by .husky/commit-msg.
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 72],
    // config-conventional's types plus wip (work in progress, e.g. before switching branches).
    "type-enum": [2, "always", ["build", "chore", "ci", "docs", "feat", "fix", "perf", "refactor", "revert", "style", "test", "wip"]],
  },
}
