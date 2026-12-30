import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { loadChromium } from '../../src/cli/doctor.js'
import { buildCss } from '../../src/engine/index.js'
import { browserSkip } from '../cli/browser.js'

describe('help text of a field', { skip: browserSkip() }, () => {
  let browser, page
  before(async () => {
    browser = await loadChromium().launch()
    page = await browser.newPage()
  })
  after(() => browser?.close())

  /** Which token the <small> is painted with, in `body`. */
  async function color(body, { type } = {}) {
    const { css } = await buildCss({ full: true })
    await page.setContent(`<style>${css}</style>${body}<i style="color:var(--destructive)"></i><b style="color:var(--muted-foreground)"></b>`)
    if (type) {
      await page.locator('input').fill(type)
      await page.locator('input').blur()
    }
    return page.evaluate(() => {
      const of = (selector) => getComputedStyle(document.querySelector(selector)).color
      return { [of('i')]: 'destructive', [of('b')]: 'muted' }[of('small')] ?? of('small')
    })
  }

  const inLabel = (attrs) => `<label>Email <input ${attrs}><small>Help</small></label>`
  const afterField = (attrs) => `<label for="e">Email</label><input id="e" ${attrs}><small>Help</small>`
  const afterLabel = (attrs) => `<label>Email <input ${attrs}></label><small>Help</small>`

  for (const [name, field] of Object.entries({ inLabel, afterField, afterLabel })) {
    for (const [place, wrap] of [['alone', (h) => h], ['in a form', (h) => `<form>${h}</form>`]]) {
      it(`${name}, ${place}: red only when the field is invalid`, async () => {
        assert.equal(await color(wrap(field('aria-invalid="true"'))), 'destructive')
        if (name !== 'afterLabel' || place !== 'alone') assert.equal(await color(wrap(field(''))), 'muted')
      })
    }
    it(`${name}: red after the browser finds the value invalid`, async () => {
      assert.equal(await color(`<form>${field('type="email"')}</form>`, { type: 'not an email' }), 'destructive')
    })
  }

  it('the help text of another field stays gray', async () => {
    assert.equal(await color(`<form>${inLabel('')}${inLabel('aria-invalid="true"')}</form>`), 'muted')
  })

  it('a color set by the project wins', async () => {
    assert.equal(await color(`<style>.mine { color: var(--muted-foreground) }</style><form><label>Email <input aria-invalid="true"><small class="mine">Help</small></label></form>`), 'muted')
  })
})
