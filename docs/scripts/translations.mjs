#!/usr/bin/env node
// @summary: Check that every English docs page has a current Spanish one: same code, same-language links, translation not older than its source.
// @usage: node docs/scripts/translations.mjs check | stamp <page.md …| all>
//
// English is the source. Each Spanish file records a hash of the English file it was made from
// (`sourceHash`); `stamp` writes it after translating. Adapted from razcue/agent-kit.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const contentDir = fileURLToPath(new URL('../content/', import.meta.url))

const pages = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => /\.(md|yml)$/.test(f)).sort() : [])

/** Hash of an English page; line endings and trailing spaces don't count. */
export function pageHash(text) {
  const normal = text.split(/\r?\n/).map((l) => l.trimEnd()).join('\n').trimEnd()
  return createHash('sha1').update(normal).digest('hex').slice(0, 12)
}

const recordedHash = (text) => /^(?:# )?sourceHash: (\w+)$/m.exec(text)?.[1]

/** Language and body of every fenced code block. Its label (`[Title]`) may be translated. */
export function codeBlocks(text) {
  return [...text.matchAll(/^( *)```(\w*)[^\n]*\n([\s\S]*?)^\1```$/gm)].map((m) => `${m[2]}\n${m[3]}`)
}

/** Links to other docs pages, outside code: `](/en/x)` and `to: /en/x`. */
export function internalLinks(text) {
  const prose = text.replace(/^( *)```[\s\S]*?^\1```$/gm, '')
  return [...prose.matchAll(/(?:\]\(|\bto: ?["']?)(\/[^)\s"'#]*)/g)].map((m) => m[1])
}

/** `2.recipes/4.forms.md` → `/recipes/forms` */
export const routeOf = (file) => `/${file.replace(/\.md$/, '').split('/').map((p) => p.replace(/^\d+\./, '')).join('/')}`.replace(/\/index$/, '')

/** Problems as `<file>: <what is wrong>`; empty when both languages are complete and current. */
export function checkTranslations(dir = contentDir) {
  const problems = []
  const files = { en: pages(join(dir, 'en')), es: pages(join(dir, 'es')) }
  const read = (locale, file) => readFileSync(join(dir, locale, file), 'utf8')

  for (const file of files.en) {
    if (!files.es.includes(file)) {
      problems.push(`es/${file}: missing, translate en/${file}`)
      continue
    }
    const [en, es] = [read('en', file), read('es', file)]
    if (recordedHash(es) !== pageHash(en)) problems.push(`es/${file}: en/${file} changed, update the translation and stamp it`)
    const [enCode, esCode] = [codeBlocks(en), codeBlocks(es)]
    if (enCode.length !== esCode.length) problems.push(`es/${file}: ${esCode.length} code blocks, en has ${enCode.length}`)
    else enCode.forEach((code, i) => code !== esCode[i] && problems.push(`es/${file}: code block ${i + 1} differs from en`))
  }
  for (const file of files.es) if (!files.en.includes(file)) problems.push(`es/${file}: has no English page`)

  for (const locale of ['en', 'es']) {
    const routes = new Set(files[locale].filter((f) => f.endsWith('.md')).map((f) => `/${locale}${routeOf(f)}`))
    for (const file of files[locale]) {
      for (const link of internalLinks(read(locale, file))) {
        if (!routes.has(link)) problems.push(`${locale}/${file}: ${link} is not a page under /${locale}`)
      }
    }
  }
  return problems
}

/** Record the current English hash in Spanish files; returns the ones written. */
export function stamp(files, dir = contentDir) {
  const targets = files.includes('all') ? pages(join(dir, 'es')) : files.map((f) => f.replace(/^.*\b(?:en|es)\//, ''))
  for (const file of targets) {
    const path = join(dir, 'es', file)
    const line = `sourceHash: ${pageHash(readFileSync(join(dir, 'en', file), 'utf8'))}`
    const text = readFileSync(path, 'utf8').replace(/^(# )?sourceHash:.*\n/m, '')
    writeFileSync(path, file.endsWith('.yml') ? `# ${line}\n${text}` : text.replace(/^---\n/, `---\n${line}\n`))
  }
  return targets
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [command, ...files] = process.argv.slice(2)
  if (command === 'check') {
    const problems = checkTranslations()
    console.log(problems.length ? problems.join('\n') : '✓ every page is complete and current in English and Spanish')
    process.exitCode = problems.length ? 1 : 0
  } else if (command === 'stamp' && files.length) {
    for (const file of stamp(files)) console.log(`stamped es/${file}`)
  } else {
    console.error('usage: translations.mjs check | stamp <page.md …| all>')
    process.exitCode = 2
  }
}
