import { parse, parseFragment } from 'parse5'
import core from '../core/manifest.js'
import { resolve } from '../engine/resolve.js'
import { vocabulary } from '../engine/scanner.js'

/**
 * The `data-*` values Blue styles, by what the element is.
 * A test compares them with docs/content/en/4.reference/1.data-attributes.md.
 */
export const VARIANTS = {
  button: ['secondary', 'outline', 'ghost', 'destructive', 'link'],
  badge: ['secondary', 'outline', 'destructive', 'success', 'warning'],
  alert: ['destructive', 'success', 'warning', 'info'],
  'menu item': ['destructive'],
}
export const SIZES = ['sm', 'lg', 'icon']
export const LAYOUTS = ['grid', 'row', 'stack', 'split']

/** Roles that a native element already has, on an element that has no meaning of its own. */
const NATIVE = {
  button: '<button>',
  link: '<a href="…">',
  checkbox: '<input type="checkbox">',
  radio: '<input type="radio">',
  switch: '<input type="checkbox" role="switch">',
  textbox: '<input> or <textarea>',
  searchbox: '<input type="search">',
  spinbutton: '<input type="number">',
  heading: '<h1> to <h6>',
  navigation: '<nav>',
  main: '<main>',
  banner: '<header>',
  contentinfo: '<footer>',
  complementary: '<aside>',
  article: '<article>',
  form: '<form>',
  table: '<table>',
  list: '<ul> or <ol>',
}
const GENERIC = new Set(['div', 'span', 'p', 'li', 'section', 'b', 'i'])
/** Roles that only make sense inside another one. */
const PARENTS = {
  tab: ['tablist'],
  menuitem: ['menu', 'menubar', 'group'],
  menuitemcheckbox: ['menu', 'menubar', 'group'],
  menuitemradio: ['menu', 'menubar', 'group'],
  option: ['listbox', 'group'],
}
const INPUT_BUTTONS = ['submit', 'reset', 'button', 'image']
const INTERACTIVE = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary', 'label', 'option'])
const CLICK = ['onclick', '@click', 'v-on:click', 'on:click']
/** Elements known to add no text; any other unknown element may bring its own name. */
const SILENT = new Set(['svg', 'path', 'g', 'use', 'circle', 'rect', 'line', 'polyline', 'polygon', 'i', 'span', 'b', 'div', 'br'])

const MAX_LENGTH = 1_000_000

const isElement = (node) => Boolean(node.tagName)
const children = (node) => (node.content ?? node).childNodes ?? []

/** Attributes by name. A Vue binding (`:alt="x"`) counts as the attribute, with an unknown value. */
function attributes(node) {
  const attrs = {}
  for (const { name, value } of node.attrs) {
    const bound = /^(?::|v-bind:)([\w-]+)/.exec(name)?.[1]
    attrs[bound ?? name] = bound ? undefined : value
  }
  return attrs
}

const describe = (node) => {
  const shown = node.attrs.map(({ name, value }) => (value ? ` ${name}="${value}"` : ` ${name}`)).join('')
  const tag = `<${node.tagName}${shown}>`
  return tag.length > 120 ? `${tag.slice(0, 117)}…>` : tag
}

/** Whether an element gives its control a name: text, an image's `alt`, `aria-label`… */
function hasName(node) {
  if (node.nodeName === '#text') return Boolean(node.value.trim())
  if (!isElement(node)) return false
  const attrs = attributes(node)
  if (attrs['aria-hidden'] === 'true') return false
  for (const name of ['aria-label', 'aria-labelledby', 'title', 'v-text', 'v-html']) {
    if (name in attrs && attrs[name] !== '') return true
  }
  if (node.tagName === 'img') return 'alt' in attrs && attrs.alt !== ''
  if (['input', 'select', 'textarea', 'script', 'style'].includes(node.tagName)) return false
  if (children(node).some(hasName)) return true
  // A component or a slot: its text is not in this HTML.
  return !SILENT.has(node.tagName) && !['a', 'button', 'label', 'title'].includes(node.tagName)
}

/**
 * Check HTML against what Blue CSS styles and what makes it accessible.
 * @param {string} html a page or a part of one
 * @returns {{ problems: Problem[], notes: string[], styles: { module: string, because: string }[] }}
 * @typedef {{ line: number, element: string, problem: string, fix: string }} Problem
 */
export function checkHtml(html) {
  if (typeof html !== 'string' || !html.trim()) throw new Error('`html` is empty: pass the HTML to check.')
  if (html.length > MAX_LENGTH) throw new Error('`html` is over 1 MB: check one page or one part at a time.')

  const whole = /<(?:!doctype|html|head|body)\b/i.test(html)
  const tree = (whole ? parse : parseFragment)(html, { sourceCodeLocationInfo: true })
  const { tags, attrs: knownAttrs } = vocabulary([core])

  const problems = []
  const tokens = new Set()
  const ids = new Map()
  const labelled = new Set()
  const count = { elements: 0, classes: 0, styles: 0 }

  const collectLabels = (node) => {
    if (node.tagName === 'label' && hasName(node)) labelled.add(attributes(node).for)
    children(node).forEach(collectLabels)
  }
  collectLabels(tree)
  labelled.delete(undefined)
  labelled.delete('')

  const visit = (node, ancestors, off) => {
    if (!isElement(node)) {
      for (const child of children(node)) visit(child, ancestors, off)
      return
    }
    const tag = node.tagName
    const attrs = attributes(node)
    const role = attrs.role
    const location = node.sourceCodeLocation
    const report = (problem, fix) => problems.push({ line: location?.startLine ?? 1, element: describe(node), problem, fix })
    // parse5 adds <html>, <head>, <body> and <tbody> when the source leaves them out.
    if (location) {
      count.elements++
      if ('class' in attrs) count.classes++
      if ('style' in attrs) count.styles++
    }
    off ||= attrs['data-blue'] === 'off'

    if (!off) {
      if (tags.has(tag)) tokens.add(`tag:${tag}`)
      for (const [name, value] of Object.entries(attrs)) {
        if (!knownAttrs.has(name)) continue
        tokens.add(`attr:${name}`)
        if (value) tokens.add(`attr:${name}=${value}`)
      }
    }

    checkMeaning({ node, tag, attrs, role, ancestors, report })
    checkNames({ node, tag, attrs, role, ancestors, labelled, report })
    // shadcn components have their own data-variant and data-size; Blue skips them.
    if (!off && !('data-slot' in attrs)) checkDataAttributes({ tag, attrs, role, report })

    if (attrs.id) {
      if (ids.has(attrs.id)) report(`The id "${attrs.id}" is already on line ${ids.get(attrs.id)}.`, 'Give each element its own id.')
      else ids.set(attrs.id, location?.startLine ?? 1)
    }

    const inside = [...ancestors, { node, tag, role, attrs }]
    for (const child of children(node)) visit(child, inside, off)
  }
  visit(tree, [], false)

  if (!count.elements) throw new Error('No elements found in `html`: pass markup, not text or a file name.')

  const notes = []
  const elements = (n) => `${n} element${n === 1 ? '' : 's'}`
  if (count.classes) notes.push(`${elements(count.classes)} with classes. Blue CSS needs none; they are fine for Tailwind utilities or your own CSS.`)
  if (count.styles) notes.push(`${elements(count.styles)} with inline styles. Check first whether structure or data-layout already does it.`)

  const { modules, reasons } = resolve([core], tokens)
  return {
    problems: problems.sort((a, b) => a.line - b.line),
    notes,
    styles: modules.filter((m) => !m.always).map((m) => ({ module: m.id, because: reasons.get(m.id) })),
  }
}

/** Elements used for something another element is made for. */
function checkMeaning({ node, tag, attrs, role, ancestors, report }) {
  const clickable = CLICK.some((name) => name in attrs || node.attrs.some((a) => a.name.startsWith(`${name}.`)))

  if (GENERIC.has(tag) && NATIVE[role]) {
    report(`<${tag}> has the role of a native element.`, `Use ${NATIVE[role]}: it works with the keyboard and Blue CSS styles it.`)
  } else if (GENERIC.has(tag) && clickable && !role) {
    report(`<${tag}> reacts to clicks but not to the keyboard.`, 'Use <button> for an action or <a href="…"> to go somewhere.')
  }
  if (tag === 'a' && !('href' in attrs)) {
    report('A link without href cannot be reached with the keyboard.', 'Add href, or use <button> if it does something on this page.')
  }
  const outer = ancestors.findLast((a) => a.tag === 'a' || a.tag === 'button')
  if (outer && (['a', 'button', 'select', 'textarea'].includes(tag) || (tag === 'input' && attrs.type !== 'hidden'))) {
    report(`<${tag}> is inside <${outer.tag}>.`, 'Put them next to each other: a control cannot contain another one.')
  }
  if (PARENTS[role] && !ancestors.some((a) => PARENTS[role].includes(a.role)) && ancestors.some((a) => a.tag)) {
    report(`role="${role}" is outside a ${PARENTS[role][0]}.`, `Put it inside an element with role="${PARENTS[role][0]}".`)
  }
  if (Number(attrs.tabindex) > 0) {
    report('A tabindex above 0 breaks the keyboard order.', 'Use tabindex="0", or no tabindex on native controls.')
  }
  if (tag === 'table' && !['presentation', 'none'].includes(role)) {
    const has = (n, name) => n.tagName === name || children(n).some((c) => has(c, name))
    // Rows may come from a component or a slot.
    if (has(node, 'td') && !has(node, 'th')) report('The table has no header cells.', 'Use <th scope="col"> in <thead>, or <th scope="row"> in each row.')
  }
  if (tag === 'html' && node.sourceCodeLocation) {
    if (!('lang' in attrs)) report('The page does not say its language.', 'Add lang, for example <html lang="en">.')
    const head = children(node).find((c) => c.tagName === 'head')
    if (!children(head).some((c) => c.tagName === 'title' && children(c).some(hasName))) report('The page has no title.', 'Add <title> in <head>.')
  }
}

/** Names a screen reader can say. */
function checkNames({ node, tag, attrs, role, ancestors, labelled, report }) {
  const named = ['aria-label', 'aria-labelledby', 'title'].some((name) => name in attrs && attrs[name] !== '')
  const type = attrs.type?.toLowerCase()

  if ((tag === 'img' || (tag === 'input' && type === 'image')) && !('alt' in attrs)) {
    report('The image has no alt.', 'Describe it in alt, or use alt="" if it is only decoration.')
  } else if (tag === 'iframe' && !named) {
    report('The iframe has no title.', 'Say what it contains in title.')
  } else if ((tag === 'input' && type !== 'hidden' && !INPUT_BUTTONS.includes(type)) || tag === 'select' || tag === 'textarea') {
    const label = ancestors.findLast((a) => a.tag === 'label')
    const hasLabel = named || (label && hasName(label.node)) || ('id' in attrs && (attrs.id === undefined || labelled.has(attrs.id)))
    if (!hasLabel) {
      const hint = 'placeholder' in attrs ? ' A placeholder is not a label: it disappears.' : ''
      report(`The field has no label.${hint}`, `Wrap it: <label>Name <${tag}${tag === 'input' ? '' : '>…</' + tag}></label>, or add aria-label.`)
    }
  } else if ((tag === 'button' || (tag === 'a' && 'href' in attrs) || role === 'button') && !hasName(node)) {
    report(`The ${tag === 'a' ? 'link' : 'button'} has no name.`, 'Add text, or aria-label if it only has an icon.')
  }
}

/** Values of Blue's own attributes. */
function checkDataAttributes({ tag, attrs, role, report }) {
  const known = (name, values, what) => {
    const value = attrs[name]
    if (value === undefined || values.includes(value)) return
    const plain = ['', 'default', 'primary'].includes(value) ? ' The default look needs no attribute.' : ''
    report(`${name}="${value}" does not exist${what ? ` for a ${what}` : ''}.`, `Use one of: ${values.join(', ')}.${plain}`)
  }
  const isButton = tag === 'button' || role === 'button' || (tag === 'input' && INPUT_BUTTONS.includes(attrs.type))
  const kind = 'data-badge' in attrs ? 'badge'
    : role?.startsWith('menuitem') ? 'menu item'
      : ['alert', 'status', 'note'].includes(role) ? 'alert'
        : isButton ? 'button' : undefined

  if (kind) known('data-variant', VARIANTS[kind], kind)
  if (kind === 'button') known('data-size', SIZES, 'button')
  known('data-layout', LAYOUTS)
  known('data-blue', ['off'])
  if (!INTERACTIVE.has(tag) && !kind && !role && !tag.includes('-') && 'data-variant' in attrs && GENERIC.has(tag)) {
    report('data-variant does nothing on this element.', 'It works on buttons, badges (data-badge), alerts (role="alert", "status" or "note") and menu items.')
  }
}
