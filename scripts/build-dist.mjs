// @summary: Build the complete stylesheet into packages/blue-css/dist (readable + minified).
// @usage: pnpm build
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { buildCss } from '@razcue/blue-css'

const dist = new URL('../packages/blue-css/dist/', import.meta.url)
const { version } = JSON.parse(await readFile(new URL('../packages/blue-css/package.json', import.meta.url), 'utf8'))
const banner = `Blue CSS v${version} | MIT | full build`

await mkdir(dist, { recursive: true })
for (const [file, minify] of [['blue.css', false], ['blue.min.css', true]]) {
  const { css, bytes, gzip } = await buildCss({ full: true, minify, banner })
  await writeFile(new URL(file, dist), css)
  console.log(`${file.padEnd(14)} ${(bytes / 1024).toFixed(1)} kB  (${(gzip / 1024).toFixed(1)} kB gzip)`)
}
