import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { it } from 'node:test'
import { checkHtml, LAYOUTS, SIZES, VARIANTS } from '../../src/mcp/check-html.js'

const docs = new URL('../../../../docs/content/en/', import.meta.url)
const problems = (html) => checkHtml(html).problems
const clean = (html) => assert.deepEqual(problems(html), [], html)
const one = (html, pattern) => {
  const found = problems(html)
  assert.equal(found.length, 1, `${html}\n${JSON.stringify(found, null, 1)}`)
  assert.match(`${found[0].problem} ${found[0].fix}`, pattern)
}

it('mcp.R2.S1 the forms recipe has no problems and lists the form styles', async () => {
  const recipe = await readFile(new URL('2.recipes/4.forms.md', docs), 'utf8')
  const result = checkHtml(/```html\n([\s\S]*?)```/.exec(recipe)[1])
  assert.deepEqual(result.problems, [])
  assert.deepEqual(result.notes, [])
  assert.deepEqual(result.styles.map((s) => s.module), ['motion', 'button', 'forms'])
})

it('every HTML example of the docs and every example page is clean', async () => {
  let count = 0
  for (const file of (await readdir(docs, { recursive: true })).filter((f) => f.endsWith('.md'))) {
    for (const [, html] of (await readFile(new URL(file, docs), 'utf8')).matchAll(/^ *```html[^\n]*\n([\s\S]*?)^ *```$/gm)) {
      count++
      clean(html)
    }
  }
  assert.ok(count > 25, `${count} examples`)
  for (const name of ['login', 'dashboard', 'kitchen-sink']) clean(await readFile(new URL(`../../../../examples/${name}.html`, import.meta.url), 'utf8'))
})

it('mcp.R2.S2 names each element with its line and its fix', () => {
  const found = problems('<div role="button">Save</div>\n<input name="email" placeholder="Email">\n<img src="/logo.png">')
  assert.deepEqual(found.map((p) => [p.line, p.element]), [[1, '<div role="button">'], [2, '<input name="email" placeholder="Email">'], [3, '<img src="/logo.png">']])
  assert.match(found[0].fix, /<button>/)
  assert.match(found[1].problem, /placeholder is not a label/)
  assert.match(found[1].fix, /<label>/)
  assert.match(found[2].fix, /alt/)
})

it('mcp.R2.S3 an unknown value names the ones that exist, for that kind of element', () => {
  one('<button data-variant="danger">Delete</button>', /"danger" does not exist for a button.*secondary, outline, ghost, destructive, link/)
  one('<button data-variant="primary">Save</button>', /needs no attribute/)
  one('<span data-badge data-variant="ghost">New</span>', /for a badge.*warning/)
  one('<button data-size="xl">Save</button>', /sm, lg, icon/)
  one('<div data-layout="columns"></div>', /grid, row, stack, split/)
  one('<div data-variant="outline">x</div>', /does nothing/)
  clean('<button data-slot="button" data-variant="default" data-size="default">shadcn</button>')
  clean('<div data-blue="off"><button data-variant="mine">Own CSS</button></div>')
})

it('the values are the ones in the docs', async () => {
  const table = (await readFile(new URL('4.reference/1.data-attributes.md', docs), 'utf8')).split('\n').filter((l) => l.startsWith('|')).map((l) => l.split('|').map((c) => c.trim()))
  const values = (what, attribute) => {
    const row = table.find((r) => r[3]?.startsWith(what) && (!attribute || r[1].includes(attribute)))
    return [...row[2].matchAll(/`([\w-]+)`/g)].map((m) => m[1])
  }
  assert.deepEqual(VARIANTS, { button: values('buttons'), badge: values('badges'), alert: values('alerts'), 'menu item': values('menu items') })
  assert.deepEqual(SIZES, values('buttons', 'data-size'))
  assert.deepEqual(LAYOUTS, values('any container'))
})

it('mcp.R2.S4 classes and inline styles are notes', () => {
  const result = checkHtml('<article class="mt-4"><h2 class="x" style="color:red">Plan</h2></article>')
  assert.deepEqual(result.problems, [])
  assert.match(result.notes[0], /^2 elements with classes.*Tailwind/)
  assert.match(result.notes[1], /^1 element with inline styles/)
})

it('a field is labelled by what surrounds or points to it, not by what is near', () => {
  clean('<label>Email <input></label>')
  clean('<label for="e">Email</label> <input id="e">')
  clean('<input aria-label="Search">')
  clean('<input type="hidden" name="id"><input type="submit" value="Send">')
  one('<label>Email</label> <input>', /no label/)
  one('<label><input></label>', /no label/)
  one('<label for="other">Email</label> <select id="e"><option>A</option></select>', /no label/)
})

it('controls need a name and cannot contain each other', () => {
  one('<button><svg><path d="M0 0"/></svg></button>', /no name.*aria-label/)
  one('<button><img src="x.svg" alt=""></button>', /no name/)
  clean('<button aria-label="Close"><svg></svg></button>')
  clean('<a href="/"><img src="logo.svg" alt="Acme"></a>')
  clean('<button><app-icon name="x"></app-icon></button>')
  one('<a href="/x"><button>Go</button></a>', /inside <a>/)
  one('<a>Open</a>', /href/)
  one('<span onclick="go()">Go</span>', /keyboard/)
})

it('roles, ids, tables and whole pages', () => {
  one('<div><div role="tab">One</div></div>', /outside a tablist/)
  one('<p id="a">1</p><p id="a">2</p>', /already on line 1/)
  one('<table><tr><td>1</td></tr></table>', /header cells/)
  one('<div tabindex="2">x</div>', /tabindex/)
  assert.deepEqual(problems('<!doctype html><html><head></head><body><h1>Hi</h1></body></html>').map((p) => p.fix.split(',')[0]), ['Add lang', 'Add <title> in <head>.'])
  clean('<!doctype html><html lang="en"><head><title>Hi</title></head><body><h1>Hi</h1></body></html>')
  clean('<main><h1>A fragment</h1></main>')
})

it('reads Vue templates: bindings count as the attribute', () => {
  clean('<template><img :src="user.photo" :alt="user.name"><a :href="url">{{ label }}</a><button :data-variant="kind">Go</button></template>')
  clean('<label :for="id">Email</label><input :id="id" v-model="email">')
  one('<template><div @click.stop="save">Save</div></template>', /keyboard/)
})

it('refuses what is not HTML', () => {
  assert.throws(() => checkHtml('  '), /empty/)
  assert.throws(() => checkHtml('src/pages/index.html'), /not text or a file name/)
  assert.throws(() => checkHtml('<p>'.repeat(400_000)), /1 MB/)
})
