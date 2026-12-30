// @summary: Check a release tag against the package version and changelog, and write its release notes.
// @usage: node scripts/release/check.mjs v0.1.1 [--notes <file>]
import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const pkgDir = new URL('../../packages/blue-css/', import.meta.url)

/** The text under `## <version>` in a changelog, or undefined. */
export function changelogSection(changelog, version) {
  const lines = changelog.split('\n')
  const start = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).trim().split(/\s/)[0] === version)
  if (start < 0) return undefined
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '))
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim() || undefined
}

/** Release notes for `tag`; throws when it must not be published. */
export function checkRelease({ tag, version, changelog }) {
  if (tag !== `v${version}`) throw new Error(`The tag is ${tag} but package.json says ${version}: expected v${version}.`)
  const notes = changelogSection(changelog, version)
  if (!notes) throw new Error(`CHANGELOG.md has no text under "## ${version}".`)
  return notes
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tag, flag, file] = process.argv.slice(2)
  try {
    if (!tag || (flag && (flag !== '--notes' || !file))) throw new Error('Usage: check.mjs <tag> [--notes <file>]')
    const { version } = JSON.parse(await readFile(new URL('package.json', pkgDir), 'utf8'))
    const notes = checkRelease({ tag, version, changelog: await readFile(new URL('CHANGELOG.md', pkgDir), 'utf8') })
    if (file) await writeFile(file, `${notes}\n`)
    console.log(`✓ ${tag} matches package.json and has a changelog section`)
  } catch (error) {
    console.error(`release: ${error.message}`)
    process.exitCode = 1
  }
}
