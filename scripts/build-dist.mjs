// @summary: Build the complete stylesheet (readable + minified) and the MCP server's docs into packages/blue-css/dist.
// @usage: pnpm build
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { buildCss } from '@razcue/blue-css'
import { buildDocs } from './build-docs.mjs'

const dist = new URL('../packages/blue-css/dist/', import.meta.url)
const { version } = JSON.parse(await readFile(new URL('../packages/blue-css/package.json', import.meta.url), 'utf8'))
const banner = `Blue CSS v${version} | MIT | full build`

await mkdir(dist, { recursive: true })
for (const [file, minify] of [['blue.css', false], ['blue.min.css', true]]) {
  const { css, bytes, gzip } = await buildCss({ full: true, minify, banner })
  await writeFile(new URL(file, dist), css)
  console.log(`${file.padEnd(14)} ${(bytes / 1024).toFixed(1)} kB  (${(gzip / 1024).toFixed(1)} kB gzip)`)
}

const pages = await buildDocs()
await writeFile(new URL('docs.json', dist), JSON.stringify(pages))
console.log(`docs.json      ${pages.length} pages`)
