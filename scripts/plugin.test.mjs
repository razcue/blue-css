// The Claude plugin matches this version of the package: files, examples, commands and docs pages.
import assert from 'node:assert/strict'
import { access, readdir, readFile } from 'node:fs/promises'
import { it } from 'node:test'
import { VARIANTS, SIZES, LAYOUTS, checkHtml } from '../packages/blue-css/src/mcp/check-html.js'
import { tools } from '../packages/blue-css/src/mcp/tools.js'
import { buildDocs } from './build-docs.mjs'

const root = new URL('../', import.meta.url)
const read = (file) => readFile(new URL(file, root), 'utf8')
const json = async (file) => {
  try {
    return JSON.parse(await read(file))
  } catch (error) {
    throw new Error(`${file}: ${error.message}`)
  }
}
const names = ['build', 'check', 'html', 'migrate', 'setup']
const skills = await Promise.all(names.map(async (name) => ({ name, file: `plugin/skills/${name}/SKILL.md`, text: await read(`plugin/skills/${name}/SKILL.md`) })))

it('plugin.R1.S2 the marketplace offers the plugin, with its skills and MCP server', async () => {
  const market = await json('.claude-plugin/marketplace.json')
  const plugin = await json('plugin/.claude-plugin/plugin.json')
  const mcp = await json('plugin/.mcp.json')
  assert.deepEqual(market.plugins.map((p) => [p.name, p.source]), [[plugin.name, './plugin']], '.claude-plugin/marketplace.json')
  assert.equal(market.plugins[0].description, plugin.description, 'both files describe the plugin the same way')
  const { command, args } = mcp.mcpServers['blue-css']
  assert.deepEqual([command, args[0], args.at(-1)], ['npx', '-y', 'mcp'], 'plugin/.mcp.json')
  for (const file of ['README.md', 'LICENSE']) await access(new URL(`plugin/${file}`, root))

  assert.deepEqual((await readdir(new URL('plugin/skills/', root))).sort(), names)
  for (const { name, file, text } of skills) {
    const front = /^---\nname: (.+)\ndescription: (.+)\n---\n\n# /.exec(text)
    assert.ok(front, `${file}: needs name, description and a title`)
    assert.equal(front[1], name, file)
    assert.ok(front[2].length <= 1024, `${file}: description of ${front[2].length} characters`)
    assert.match(front[2], /Use (?:before|when)/, `${file}: the description says when to use it`)
  }
})

it('plugin.R2.S1 the HTML examples have no problems', () => {
  let count = 0
  for (const { file, text } of skills) {
    for (const [, label, html] of text.matchAll(/^```html(?: \[(\w+)\])?\n([\s\S]*?)^```$/gm)) {
      const { problems, notes } = checkHtml(html)
      if (label === 'Before') assert.ok(problems.length, `${file}: "Before" shows no problem`)
      else assert.deepEqual([...problems, ...notes], [], file)
      count++
    }
  }
  assert.ok(count >= 4, `${count} examples`)
})

it('plugin.R2.S2 every command, option, tool, page and data-* value named exists', async () => {
  const cli = await read('packages/blue-css/src/cli/cli.js')
  const pages = (await buildDocs()).map((p) => p.path)
  const values = { 'data-variant': Object.values(VARIANTS).flat(), 'data-size': SIZES, 'data-layout': LAYOUTS, 'data-blue': ['off'] }
  const found = { command: 0, page: 0, tool: 0 }
  for (const { file, text } of skills) {
    for (const [, command, rest] of text.matchAll(/npx blue-css ([a-z]+)(.*)/g)) {
      found.command++
      assert.match(cli, new RegExp(`^  blue-css ${command} `, 'm'), `${file}: blue-css ${command}`)
      for (const [, option] of rest.matchAll(/--([a-z-]+)/g)) assert.ok(new RegExp(`['\\s]${option}'?: \\{`).test(cli), `${file}: --${option}`)
    }
    for (const [, page] of text.matchAll(/`(\/(?:getting-started|recipes|integrations|reference)\/[\w-]+)`/g)) {
      found.page++
      assert.ok(pages.includes(page), `${file}: ${page}`)
    }
    for (const [, tool] of text.matchAll(/`((?:list|get|check)-[a-z]+)`/g)) {
      found.tool++
      assert.ok(tools.some((t) => t.name === tool), `${file}: ${tool}`)
    }
    const after = text.replace(/^```html \[Before\][\s\S]*?^```$/gm, '')
    for (const [, name, value] of after.matchAll(/(data-[a-z]+)="([\w-]+)"/g)) assert.ok(values[name]?.includes(value), `${file}: ${name}="${value}"`)
  }
  for (const [what, count] of Object.entries(found)) assert.ok(count >= 3, `${count} of ${what}`)
})
