// Pack the npm package and use it as a stranger would: installed by npm in
// projects outside the repository. Needs network access. Run: pnpm test:package
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const pkgDir = fileURLToPath(new URL('../../packages/blue-css/', import.meta.url))
const pkg = JSON.parse(await readFile(join(pkgDir, 'package.json'), 'utf8'))
const range = (name) => `${name}@${pkg.devDependencies[name]}`
const env = { ...process.env, NUXT_TELEMETRY_DISABLED: '1' }

const tmp = await mkdtemp(join(tmpdir(), 'blue-package-'))
after(() => rm(tmp, { recursive: true, force: true }))

/** Create a project with `files`, then install the packed package plus `deps`. */
async function project(name, tarball, deps, files) {
  const cwd = join(tmp, name)
  const all = { 'package.json': JSON.stringify({ name, private: true, type: 'module' }), ...files }
  for (const [file, text] of Object.entries(all)) {
    await mkdir(dirname(join(cwd, file)), { recursive: true })
    await writeFile(join(cwd, file), text)
  }
  await exec('npm', ['install', '--no-audit', '--no-fund', tarball, ...deps], { cwd, env })
  const run = (command, ...args) => exec('npx', ['--no', '--', command, ...args], { cwd, env })
  return { cwd, run, read: (file) => readFile(join(cwd, file), 'utf8') }
}

describe('packed @razcue/blue-css', { concurrency: true, timeout: 300_000 }, () => {
  let tarball
  let files

  before(async () => {
    // As in a clean checkout: `prepack` has to build the stylesheets.
    await rm(join(pkgDir, 'dist'), { recursive: true, force: true })
    await exec('npm', ['pack', '--pack-destination', tmp], { cwd: pkgDir })
    tarball = join(tmp, (await readdir(tmp)).find((f) => f.endsWith('.tgz')))
    files = (await exec('tar', ['-tzf', tarball])).stdout.trim().split('\n').map((f) => f.replace(/^package\//, ''))
  })

  it('package.R2.S2 contains both stylesheets when packed without dist', () => {
    for (const f of ['dist/blue.css', 'dist/blue.min.css']) assert.ok(files.includes(f), f)
  })

  it('package.R4.S1 contains no tests, playgrounds or config files', () => {
    const allowed = /^(?:(?:bin|src|dist)\/|(?:package\.json|README\.md|CHANGELOG\.md|LICENSE)$)/
    assert.deepEqual(files.filter((f) => !allowed.test(f) || /test|fixture|playground|\.config\./.test(f)), [])
  })

  it('package.R1.S4 package.R2.S1 package.R3.S1 works with no framework installed', async () => {
    const app = await project('cli', tarball, [], {
      'dist/index.html': '<main><table><tr><td>1</td></tr></table></main>',
      'full.mjs': "console.log(import.meta.resolve('@razcue/blue-css/blue.css'))",
    })
    for (const name of ['vite', 'nuxt', 'reka-ui']) assert.ok(!(await readdir(join(app.cwd, 'node_modules'))).includes(name), name)
    await app.run('blue-css', 'build', 'dist', '-o', 'dist/blue.css', '--no-minify')
    const css = await app.read('dist/blue.css')
    assert.match(css, /tbody/)
    assert.doesNotMatch(css, /field-sizing/)

    const { stdout } = await exec(process.execPath, ['full.mjs'], { cwd: app.cwd })
    const full = await readFile(fileURLToPath(stdout.trim()), 'utf8')
    assert.ok(full.includes(`Blue CSS v${pkg.version} `), 'version banner')
    assert.match(full, /field-sizing/)
  })

  it('mcp.R1.S1 answers an MCP client from the installed package', async () => {
    const app = await project('mcp', tarball, [`@modelcontextprotocol/sdk@${pkg.devDependencies['@modelcontextprotocol/sdk']}`], {
      'client.mjs': `import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const client = new Client({ name: 'test', version: '1' })
await client.connect(new StdioClientTransport({ command: 'npx', args: ['--no', '@razcue/blue-css', 'mcp'] }))
const call = async (name, args = {}) => (await client.callTool({ name, arguments: args })).content[0].text
console.log(JSON.stringify({
  version: client.getServerVersion().version,
  pages: await call('list-pages'),
  forms: await call('get-page', { path: '/recipes/forms' }),
  check: JSON.parse(await call('check-html', { html: '<img src="x.png">' })),
}))
await client.close()
`,
    })
    const { stdout } = await exec(process.execPath, ['client.mjs'], { cwd: app.cwd, env })
    const answer = JSON.parse(stdout)
    assert.equal(answer.version, pkg.version)
    assert.match(answer.pages, /\/integrations\/ai-agents/)
    assert.match(answer.forms, /^# Forms/)
    assert.equal(answer.check.problems.length, 1)
    assert.equal((await app.run('blue-css', '--version')).stdout.trim(), pkg.version)
  })

  it('package.R1.S1 package.R1.S3 builds a Vite app with the preset by name, and type-checks', async () => {
    const app = await project('vite-app', tarball, [...['vite', 'vue', '@vitejs/plugin-vue', 'reka-ui'].map(range), 'typescript@5', '@types/node@22'], {
      'index.html': '<div id="app"></div><script type="module" src="/main.js"></script>',
      'main.js': "import { createApp } from 'vue'\nimport App from './App.vue'\ncreateApp(App).mount('#app')\n",
      'App.vue': await readFile(join(pkgDir, 'test/preset-reka/fixtures/select-only/src/App.vue'), 'utf8'),
      'vite.config.js': "import vue from '@vitejs/plugin-vue'\nimport blue from '@razcue/blue-css/vite'\nexport default { plugins: [vue(), blue({ presets: ['@razcue/blue-css/preset-reka'], minify: false })] }\n",
      'types.ts': "import { buildCss, defineConfig } from '@razcue/blue-css'\nimport reka from '@razcue/blue-css/preset-reka'\nimport blue from '@razcue/blue-css/vite'\nexport const config = defineConfig({ presets: [reka] })\nexport const css: Promise<string> = buildCss(config).then((r) => r.css)\nexport const href: string | undefined = blue({ presets: [reka] }).api.href\n// @ts-expect-error unknown options are rejected, so the types are really loaded\nblue({ nope: true })\n",
    })
    const [, types] = await Promise.all([
      app.run('vite', 'build'),
      app.run('tsc', '--noEmit', '--strict', '--module', 'nodenext', '--target', 'es2022', '--skipLibCheck', 'types.ts').catch((e) => e),
    ])
    assert.equal(types.code ?? 0, 0, types.stdout)
    const [, href] = /<link rel="stylesheet" href="\/(assets\/blue-[\w-]+\.css)">/.exec(await app.read('dist/index.html')) ?? []
    assert.ok(href, 'stylesheet linked')
    const css = await app.read(`dist/${href}`)
    // Every build lists the modules it contains.
    const modules = /--blue-modules:([^;]+);/.exec(css)[1]
    assert.match(modules, /reka\/select/)
    assert.doesNotMatch(modules, /reka\/(?:accordion|dialog|toast)/)
  })

  it('package.R1.S2 builds a Nuxt app and types its config', async () => {
    const app = await project('nuxt-app', tarball, [range('nuxt')], {
      'nuxt.config.ts': "export default defineNuxtConfig({ modules: ['@razcue/blue-css/nuxt'], compatibilityDate: '2026-01-01', nitro: { prerender: { routes: ['/', '/about'] } } })\n",
      'app/pages/index.vue': '<template><main><table><tbody><tr><td>1</td></tr></tbody></table></main></template>\n',
      'app/pages/about.vue': '<template><main><h1>About</h1></main></template>\n',
      'app/app.vue': '<template><NuxtPage /></template>\n',
    })
    await app.run('nuxt', 'build')
    const file = (await readdir(join(app.cwd, '.output/public/_nuxt'))).find((f) => /^blue\.[\w-]{8}\.css$/.test(f))
    assert.ok(file, 'stylesheet written')
    for (const page of ['index.html', 'about/index.html']) {
      assert.ok((await app.read(`.output/public/${page}`)).includes(`href="/_nuxt/${file}"`), page)
    }
    await app.run('nuxt', 'prepare')
    assert.match(await app.read('.nuxt/types/modules.d.ts'), /"blue"\]\??: typeof import\("@razcue\/blue-css\/nuxt"\)/)
  })
})
