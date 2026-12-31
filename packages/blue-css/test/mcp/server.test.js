import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { after, before, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { normalizePath } from '../../src/mcp/docs.js'
import { createHandler, serve } from '../../src/mcp/server.js'

const bin = fileURLToPath(new URL('../../bin/blue-css.js', import.meta.url))
const { version } = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'))

// Any network use ends the server; Node's permission model does the same for writes and processes.
const offline = `data:text/javascript,${encodeURIComponent(`
  import net from 'node:net'; import dns from 'node:dns'; import dgram from 'node:dgram'
  const stop = () => { process.stderr.write('NETWORK'); process.exit(9) }
  net.Socket.prototype.connect = stop; net.Server.prototype.listen = stop; dns.lookup = stop; dgram.createSocket = stop; globalThis.fetch = stop
`)}`

describe('blue-css mcp, with the official client', () => {
  let client, cwd, stderr = ''
  before(async () => {
    cwd = await mkdtemp(join(tmpdir(), 'blue-mcp-'))
    await writeFile(join(cwd, 'index.html'), '<h1>Mine</h1>')
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: ['--permission', '--disable-warning=SecurityWarning', '--allow-addons', '--allow-fs-read=*', '--import', offline, bin, 'mcp'],
      cwd,
      stderr: 'pipe',
    })
    transport.stderr.on('data', (d) => (stderr += d))
    client = new Client({ name: 'test', version: '1' })
    await client.connect(transport)
  })
  after(async () => {
    await client?.close()
    await rm(cwd, { recursive: true, force: true })
  })
  const call = async (name, args = {}) => {
    const { content, isError } = await client.callTool({ name, arguments: args })
    return { text: content[0].text, isError: Boolean(isError) }
  }

  it('mcp.R4.S1 lists three tools with their input described', async () => {
    assert.deepEqual(client.getServerVersion(), { name: 'blue-css', title: 'Blue CSS', version })
    assert.match(client.getInstructions(), /check-html/)
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map((t) => t.name), ['list-pages', 'get-page', 'check-html'])
    for (const tool of tools) {
      assert.ok(tool.description.length > 50)
      for (const property of Object.values(tool.inputSchema.properties)) assert.ok(property.description)
    }
  })

  it('mcp.R1.S1 lists every docs page, then returns one with its examples', async () => {
    const files = (await readdir(new URL('../../../../docs/content/en/', import.meta.url), { recursive: true })).filter((f) => f.endsWith('.md') && f !== 'index.md')
    const { text } = await call('list-pages')
    assert.equal(text.split('\n').length, files.length)
    assert.match(text, /^- \/recipes\/forms: Forms\. Labels, inputs/m)
    const page = await call('get-page', { path: '/recipes/forms' })
    assert.match(page.text, /^# Forms\n/)
    assert.match(page.text, /<input type="checkbox" role="switch" checked>/)
    assert.doesNotMatch(page.text, /blue-example|^::/m)
    assert.match((await call('get-page', { path: '/reference/modules' })).text, /\| `dialog` \| components \| `tag:dialog`/)
    assert.match((await call('get-page', { path: '/reference/tokens' })).text, /\| `--primary` \| `light-dark/)
  })

  it('mcp.R1.S2 an unknown page is an error the model can act on', async () => {
    const wrong = await call('get-page', { path: '/recipes/nothing' })
    assert.ok(wrong.isError)
    assert.match(wrong.text, /list-pages/)
    assert.equal((await call('get-page', { path: '/recipes/tables' })).isError, false)
  })

  it('mcp.R4.S2 wrong input says what is missing, and the server keeps answering', async () => {
    assert.match((await call('check-html')).text, /missing `html`/)
    assert.match((await call('check-html', { html: 5 })).text, /must be a string/)
    assert.match((await call('check-html', { html: '' })).text, /empty/)
    await assert.rejects(call('write-file'), /Unknown tool: write-file\. The tools are list-pages/)
    assert.deepEqual(JSON.parse((await call('check-html', { html: '<p>Hi</p>' })).text).problems, [])
  })

  it('mcp.R1.S3 mcp.R3.S1 needs no network, writes nothing and says so', async () => {
    const { tools } = await client.listTools()
    for (const { annotations } of tools) assert.deepEqual([annotations.readOnlyHint, annotations.openWorldHint], [true, false])
    await call('list-pages')
    await call('get-page', { path: '/recipes/forms' })
    await call('check-html', { html: '<p>Hi</p>' })
    assert.deepEqual(await readdir(cwd), ['index.html'])
    assert.equal(await readFile(join(cwd, 'index.html'), 'utf8'), '<h1>Mine</h1>')
    assert.equal(stderr, '')
  })
})

it('page addresses in the forms a model tries', () => {
  for (const path of ['/recipes/forms', 'recipes/forms', '/en/recipes/forms', '/es/recipes/forms', '/recipes/forms.md', '/recipes/forms/', '/recipes/forms#choices', 'https://razcue.github.io/blue-css/en/recipes/forms']) {
    assert.equal(normalizePath(path), '/recipes/forms', path)
  }
})

it('protocol: versions, notifications, unknown methods, bad lines, several messages at once', async () => {
  const handle = createHandler('1.0.0')
  const init = (protocolVersion) => handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion } })
  assert.equal((await init('2025-03-26')).result.protocolVersion, '2025-03-26')
  assert.equal((await init('2099-01-01')).result.protocolVersion, '2025-11-25')
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), undefined)
  assert.equal((await handle({ jsonrpc: '2.0', id: 2, method: 'toString' })).error.code, -32601)

  const [input, output] = [new PassThrough(), new PassThrough()]
  input.end('not json\n\n{"jsonrpc":"2.0","id":7,"method":"ping"}\n[{"jsonrpc":"2.0","id":8,"method":"ping"},{"jsonrpc":"2.0","method":"x"}]\nnull\n')
  await serve({ version: '1.0.0', input, output })
  const lines = output.read().toString().trim().split('\n').map((l) => JSON.parse(l))
  assert.deepEqual(lines.map((l) => (Array.isArray(l) ? l.map((m) => m.id) : (l.error?.code ?? l.id))), [-32700, 7, [8], -32600])
})
