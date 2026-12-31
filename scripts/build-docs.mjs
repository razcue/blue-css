// @summary: Write the English docs into packages/blue-css/dist/docs.json, as plain Markdown for the MCP server.
// @usage: pnpm build
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { core } from '@razcue/blue-css'
import reka from '@razcue/blue-css/preset-reka'

const contentDir = fileURLToPath(new URL('../docs/content/en/', import.meta.url))

const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`).join('\n')
const code = (s) => `\`${s}\``

function moduleTable(name) {
  const manifest = [core, reka].find((m) => m.name === name)
  if (!manifest) throw new Error(`No manifest named ${name}`)
  return table(['Module', 'Layer', 'Ships when the output has', 'Needs'], manifest.modules.map((m) => [
    code(m.id), m.layer, m.always ? 'always' : (m.triggers ?? []).map(code).join(', ') || 'another module needs it', (m.deps ?? []).map(code).join(', '),
  ]))
}

async function tokenTable(group) {
  const css = await readFile(join(core.dir, 'tokens.css'), 'utf8')
  const start = css.indexOf(':root {')
  const tokens = [...css.slice(start, css.indexOf('\n}', start)).matchAll(/(--[\w-]+):\s*([^;]+);/g)]
    .filter(([, name]) => name.startsWith('--blue-') === (group === 'blue'))
  return table(['Token', 'Value'], tokens.map(([, name, value]) => [code(name), code(value.replace(/\s+/g, ' ').trim())]))
}

/** A docs page as Markdown: Docus components become plain text, links point to other pages of the MCP server. */
export async function toMarkdown(source) {
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source)
  const field = (name) => new RegExp(`^${name}: (.*)$`, 'm').exec(front)?.[1].replace(/^(['"])(.*)\1$/, '$2')
  const [title, description] = [field('title'), field('description')]
  const parts = await Promise.all(body.split(/(^ *```[\s\S]*?^ *```$)/m).map(async (part, i) => {
    if (i % 2) return part
    let text = part
      .replace(/^:{2,}[\w-]*(?:\{[^}\n]*\})?\n/gm, '')
      .replace(/\]\(\/en(?=\/)/g, '](')
    for (const [whole, kind, value] of text.matchAll(/^:(module|token)-table\{\w+="([^"]+)"\}$/gm)) {
      text = text.replace(whole, kind === 'module' ? moduleTable(value) : await tokenTable(value))
    }
    return text
  }))
  const content = `# ${title}\n\n${description}\n\n${parts.join('').replace(/\n{3,}/g, '\n\n').trim()}\n`
  const left = parts.filter((_, i) => i % 2 === 0).join('').match(/^:+[\w-]+.*$/m)
  if (left) throw new Error(`${title}: ${left[0]} has no plain Markdown version yet, add it to scripts/build-docs.mjs`)
  return { title, description, content }
}

/** Every docs page except the home page, in reading order. */
export async function buildDocs() {
  const files = (await readdir(contentDir, { recursive: true })).filter((f) => f.endsWith('.md') && f !== 'index.md').sort()
  return Promise.all(files.map(async (file) => ({
    path: `/${file.replace(/\.md$/, '').split('/').map((p) => p.replace(/^\d+\./, '')).join('/')}`,
    ...(await toMarkdown(await readFile(join(contentDir, file), 'utf8'))),
  })))
}
