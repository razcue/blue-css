#!/usr/bin/env node
// Last step of `generate`: checks the built site, so a broken one is never published.
// Scenario ids: work/specs/docs/spec.md.
//
//   node scripts/check-site.mjs <output dir>    (NUXT_SITE_URL and NUXT_APP_BASE_URL as in the build)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { contentDir, routeOf } from './translations.mjs'

const out = process.argv[2]
const origin = process.env.NUXT_SITE_URL || 'https://razcue.github.io'
const base = (process.env.NUXT_APP_BASE_URL || '/').replace(/\/$/, '')
const site = origin + base
const problems = []
const read = (file) => readFileSync(join(out, file), 'utf8')

const paths = readdirSync(join(contentDir, 'en'), { recursive: true }).filter((f) => f.endsWith('.md')).map(routeOf)

/** Attributes of every `tag` in the HTML, as objects. */
const tags = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\s([^>]*)>`, 'g'))]
  .map((m) => Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])))

/** What a shared link shows: title, description and an image that exists. */
function checkPreview(page, html) {
  const meta = Object.fromEntries(tags(html, 'meta').map((m) => [m.property ?? m.name, m.content]))
  for (const name of ['title', 'description', 'image'].flatMap((n) => [`og:${n}`, `twitter:${n}`])) {
    if (!meta[name]) problems.push(`docs.R9.S1 ${page}: no ${name}`)
    else if (name.endsWith('image') && !(meta[name].startsWith(`${site}/`) && existsSync(join(out, meta[name].slice(site.length))))) {
      problems.push(`docs.R9.S1 ${page}: ${name} ${meta[name]} was not built`)
    }
  }
}
checkPreview('/', read('index.html'))

for (const locale of ['en', 'es']) {
  for (const path of paths) {
    const page = `/${locale}${path}`
    if (!existsSync(join(out, `${page}.html`))) {
      problems.push(`docs.R1.S1 ${page} was not built`)
      continue
    }
    const html = read(`${page}.html`)
    if (tags(html, 'html')[0]?.lang !== locale) problems.push(`docs.R1.S1 ${page}: <html lang> is not ${locale}`)

    checkPreview(page, html)
    const trackers = tags(html, 'script').filter((s) => s.src === 'https://cloud.umami.is/script.js' && s['data-website-id'] && s['data-domains'])
    if (trackers.length !== 1) problems.push(`docs.R8.S1 ${page}: ${trackers.length} analytics scripts`)

    const links = tags(html, 'link')
    const canonical = links.filter((l) => l.rel === 'canonical').map((l) => l.href)
    if (canonical.join() !== site + page) problems.push(`docs.R6.S1 ${page}: canonical is ${canonical.join() || 'missing'}`)
    for (const [lang, target] of [['en', 'en'], ['es', 'es'], ['x-default', 'en']]) {
      const found = [...new Set(links.filter((l) => l.rel === 'alternate' && l.hreflang === lang).map((l) => l.href))]
      if (found.join() !== `${site}/${target}${path}`) problems.push(`docs.R6.S1 ${page}: hreflang ${lang} is ${found.join() || 'missing'}`)
    }

    // Links to docs pages stay in the language and open a built page. Files (/x.svg) are not pages.
    for (const { href } of tags(html, 'a')) {
      if (!href?.startsWith(`${base}/`)) continue
      const target = href.slice(base.length).split(/[?#]/)[0]
      if (/\.\w+$/.test(target)) continue
      if (!target.startsWith(`/${locale}`) || !existsSync(join(out, `${target}.html`))) problems.push(`docs.R5.S2 ${page}: links to ${href}`)
    }
  }
}

for (const path of paths.filter(Boolean)) {
  if (!existsSync(join(out, `${path}.html`))) problems.push(`docs.R3.S1 ${path} has no redirect`)
  else checkPreview(path, read(`${path}.html`))
}

const locs = (file) => [...read(file).matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])
const listed = locs('sitemap.xml').flatMap((url) => {
  if (url.startsWith(`${site}/`) && existsSync(join(out, url.slice(site.length)))) return locs(url.slice(site.length))
  problems.push(`docs.R6.S2 sitemap.xml: ${url} was not built`)
  return []
}).sort()
const expected = ['en', 'es'].flatMap((locale) => paths.map((path) => `${site}/${locale}${path}`)).sort()
for (const url of expected) if (!listed.includes(url)) problems.push(`docs.R6.S2 the sitemap misses ${url}`)
for (const url of listed) if (!expected.includes(url)) problems.push(`docs.R6.S2 the sitemap lists ${url}, not a docs page`)

const llms = [...read('llms.txt').matchAll(/\]\((\S+?)\)/g)].map((m) => m[1])
for (const path of paths) {
  const count = llms.filter((url) => url.replace('/raw/', '/').replace(/\.md$/, '') === `${site}/en${path}`).length
  if (count !== 1) problems.push(`docs.R7.S1 llms.txt lists /en${path} ${count} times`)
}
for (const url of llms) {
  if (url.includes('/es/') || url.endsWith('/es.md')) problems.push(`docs.R7.S1 llms.txt lists ${url}`)
  else if (url.startsWith(origin) && !existsSync(join(out, url.slice(site.length)))) problems.push(`docs.R7.S1 llms.txt: ${url} was not built`)
}

console.log(problems.length ? problems.join('\n') : `check-site: ${paths.length} pages in each language, links, previews, analytics, search engine tags and llms.txt are right`)
process.exitCode = problems.length ? 1 : 0
