import assert from 'node:assert/strict'
import { it } from 'node:test'
import { changelogSection, checkRelease } from './check.mjs'

const changelog = '# Changelog\n\n## 0.1.1\n\n- Fixed tabs.\n\n## 0.1.0\n\nFirst release.\n\n## 0.0.9\n'

it('returns only the notes of the tagged version', () => {
  assert.equal(checkRelease({ tag: 'v0.1.1', version: '0.1.1', changelog }), '- Fixed tabs.')
  assert.equal(checkRelease({ tag: 'v0.1.0', version: '0.1.0', changelog }), 'First release.')
})

it('release.R2.S1 names both versions when tag and package differ', () => {
  assert.throws(() => checkRelease({ tag: 'v0.2.0', version: '0.1.1', changelog }), /v0\.2\.0.*0\.1\.1/)
})

it('release.R2.S2 rejects a version with no changelog section, or an empty one', () => {
  assert.throws(() => checkRelease({ tag: 'v0.1.2', version: '0.1.2', changelog }), /no text under "## 0\.1\.2"/)
  assert.throws(() => checkRelease({ tag: 'v0.0.9', version: '0.0.9', changelog }), /no text/)
  assert.equal(changelogSection(changelog, '0.1'), undefined)
})
