// @summary: Visual verification of tree-shaking: full vs shaken CSS must render identically.
// @usage: pnpm verify
//
// For every example page: build a stylesheet shaken against that page alone,
// then screenshot the page with the full CSS and with the shaken CSS, in light
// and dark mode. The screenshots must be pixel-identical: anything else means
// the scanner missed a module the page needs. Dialogs and popovers are closed on
// load, so each one is also opened and compared.
//
// Screenshots are written to .verify/ for review. Requires Playwright.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { buildCss } from '@razcue/blue-css'

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error('verify: Playwright is not installed (npm i -D playwright).')
  process.exit(1)
}

const root = new URL('../', import.meta.url)
const examples = new URL('examples/', root)
const out = new URL('.verify/', root)
await mkdir(out, { recursive: true })

const fullCss = await readFile(new URL('packages/blue-css/dist/blue.css', root), 'utf8')
const pages = (await readdir(examples)).filter((f) => f.endsWith('.html')).sort()
const browser = await chromium.launch()
let failures = 0

/** Runs in the page: wait for opening transitions to end (spinners never do). */
async function settle() {
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  const finite = document.getAnimations().filter((a) => a.effect.getComputedTiming().endTime !== Infinity)
  await Promise.allSettled(finite.map((a) => a.finished))
}

/** The page as loaded, then with each dialog and popover open: [state, png] pairs. */
async function capture(tab) {
  const shots = [['page', await tab.screenshot({ fullPage: true, animations: 'disabled' })]]
  const overlays = tab.locator('dialog, [popover]')
  for (let i = 0; i < (await overlays.count()); i++) {
    const overlay = overlays.nth(i)
    await overlay.evaluate((el) => (el.matches('dialog') ? el.showModal() : el.showPopover()))
    await tab.evaluate(settle)
    shots.push([`overlay-${i + 1}`, await tab.screenshot({ animations: 'disabled' })])
    await overlay.evaluate((el) => (el.matches('dialog') ? el.close() : el.hidePopover()))
  }
  return shots
}

for (const page of pages) {
  const file = fileURLToPath(new URL(page, examples))
  const shaken = await buildCss({ content: [file], minify: false })
  const name = page.replace(/\.html$/, '')
  await writeFile(new URL(`${name}.shaken.css`, out), shaken.css)

  for (const colorScheme of ['light', 'dark']) {
    const shots = {}
    for (const [variant, css] of [['full', fullCss], ['shaken', shaken.css]]) {
      const context = await browser.newContext({ colorScheme, viewport: { width: 1280, height: 900 } })
      const tab = await context.newPage()
      await tab.route('**/blue.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))
      await tab.goto(new URL(page, examples).href)
      shots[variant] = await capture(tab)
      for (const [state, png] of shots[variant]) {
        await writeFile(new URL(`${name}.${colorScheme}.${state}.${variant}.png`, out), png)
      }
      await context.close()
    }
    const different = shots.full.filter(([, png], i) => !png.equals(shots.shaken[i][1])).map(([state]) => state)
    const same = different.length === 0
    if (!same) failures++
    console.log(
      `${same ? '✓' : '✗'} ${page.padEnd(18)} ${colorScheme.padEnd(5)}  ` +
        `${shaken.included.length} modules, ${(shaken.gzip / 1024).toFixed(1)} kB gzip` +
        (same ? '' : `  → ${different.join(', ')} differ, see .verify/`),
    )
  }
}

await browser.close()
if (failures) {
  console.error(`\nverify: ${failures} mismatch(es) between full and shaken CSS.`)
  process.exit(1)
}
