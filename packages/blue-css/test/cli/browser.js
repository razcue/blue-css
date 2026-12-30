import { existsSync } from 'node:fs'
import { loadChromium } from '../../src/cli/doctor.js'

/**
 * `skip` value for browser suites: false when Chromium can run, else the reason.
 * In CI a missing browser throws, so those suites can never be skipped unnoticed.
 */
export function browserSkip({ env = process.env, load = loadChromium } = {}) {
  let reason
  try {
    if (!existsSync(load().executablePath())) reason = 'Playwright browser is missing (npx playwright install chromium)'
  } catch {
    reason = 'Playwright is not installed'
  }
  if (!reason) return false
  if (env.CI) throw new Error(`${reason}: browser tests must run in CI`)
  return reason
}
