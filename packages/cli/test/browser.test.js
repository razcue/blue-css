import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { browserSkip } from './browser.js'

const noBrowser = () => ({ executablePath: () => '/nonexistent/chromium' })
const noPackage = () => {
  throw new Error('Cannot find module')
}

describe('browserSkip', () => {
  it('ci.R2.S1 fails in CI when the browser or Playwright is missing', () => {
    assert.throws(() => browserSkip({ env: { CI: 'true' }, load: noBrowser }), /browser is missing/)
    assert.throws(() => browserSkip({ env: { CI: 'true' }, load: noPackage }), /not installed/)
  })

  it('ci.R2.S2 skips with a reason outside CI', () => {
    assert.match(browserSkip({ env: {}, load: noBrowser }), /browser is missing/)
    assert.match(browserSkip({ env: {}, load: noPackage }), /not installed/)
  })

  it('runs the suite when the browser exists', () => {
    assert.equal(browserSkip({ env: { CI: 'true' }, load: () => ({ executablePath: () => process.execPath }) }), false)
  })
})
