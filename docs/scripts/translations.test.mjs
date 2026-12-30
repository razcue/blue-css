import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { checkTranslations, stamp } from './translations.mjs'

const enForms = '---\ntitle: Forms\n---\n\nSee [home](/en).\n\n```html\n<button>Save</button>\n```\n'
const esForms = '---\ntitle: Formularios\n---\n\nVe al [inicio](/es).\n\n```html\n<button>Save</button>\n```\n'
const base = {
  'en/index.md': '---\ntitle: Home\n---\n',
  'es/index.md': '---\ntitle: Inicio\n---\n',
  'en/2.recipes/.navigation.yml': 'title: Recipes\n',
  'es/2.recipes/.navigation.yml': 'title: Recetas\n',
  'en/2.recipes/4.forms.md': enForms,
  'es/2.recipes/4.forms.md': esForms,
}

/** A content folder whose Spanish pages are current; `edit` then changes files. */
function content(t, edit = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'blue-docs-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const write = (files) => {
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      writeFileSync(join(dir, file), text)
    }
  }
  write(base)
  stamp(['all'], dir)
  write(edit)
  return dir
}

test('the docs are complete and current in both languages', () => {
  assert.deepEqual(checkTranslations(), [])
})

test('translated and stamped pages pass', (t) => {
  assert.deepEqual(checkTranslations(content(t)), [])
})

test('docs.R1.S3 a page without a translation is named', (t) => {
  assert.deepEqual(checkTranslations(content(t, { 'en/2.recipes/5.new.md': '---\ntitle: New\n---\n' })), [
    'es/2.recipes/5.new.md: missing, translate en/2.recipes/5.new.md',
  ])
})

test('docs.R4.S1 an edited English page is named until its translation is stamped again', (t) => {
  const dir = content(t, { 'en/2.recipes/4.forms.md': enForms.replace('See', 'Go to') })
  assert.deepEqual(checkTranslations(dir), ['es/2.recipes/4.forms.md: en/2.recipes/4.forms.md changed, update the translation and stamp it'])
  stamp(['es/2.recipes/4.forms.md'], dir)
  assert.deepEqual(checkTranslations(dir), [])
})

test('docs.R4.S2 a code block that differs is named', (t) => {
  const dir = content(t, { 'es/2.recipes/4.forms.md': esForms.replace('>Save<', '>Guardar<') })
  stamp(['all'], dir)
  assert.deepEqual(checkTranslations(dir), ['es/2.recipes/4.forms.md: code block 1 differs from en'])
})

test('docs.R5.S2 a link to the other language or to no page is named', (t) => {
  const dir = content(t, { 'es/2.recipes/4.forms.md': esForms.replace('(/es)', '(/en) y [tablas](/es/recipes/tables)') })
  stamp(['all'], dir)
  assert.deepEqual(checkTranslations(dir), [
    'es/2.recipes/4.forms.md: /en is not a page under /es',
    'es/2.recipes/4.forms.md: /es/recipes/tables is not a page under /es',
  ])
})
