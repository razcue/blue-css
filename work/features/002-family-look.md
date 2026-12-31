---
status: done # in-progress | parked | done
---

# Docs: same icon, colors and language button as agent-kit and the portfolio

- [x] Icon, palette, code colors and language button from agent-kit
  - evidence: built site next to the live agent-kit site, light and dark, at 1280, 390 and 320 px → same color tokens, background and button color; `favicon.svg` and `favicon.ico` are the same files
- [x] "by Rayko Azcue" next to the title ("por Rayko Azcue" in Spanish)
  - evidence: same run → header text right in both languages, nothing overlaps or overflows; the GitHub icon hides below 360 px to make room
- [x] The author in the header links to the portfolio, in a new tab
  - evidence: clicked in a browser, en and es, 1280 to 320 px → icon and title go home, the author opens https://razcue.github.io/; no nested links
- [x] Checks
  - evidence: `pnpm docs:pages` → check-site ok, 24 pages per language; docs tests → 14 pass
