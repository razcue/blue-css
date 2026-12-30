#!/usr/bin/env node
// After `nuxt generate`, for static hosts such as GitHub Pages:
// - adds the base path (/blue-css/) to the absolute same-origin URLs Docus
//   writes without it (llms.txt, llms-full.txt, sitemap.md, canonical links)
//   and to its hard-coded favicon link, and removes it where social images and
//   sitemaps get it twice. Docus 5 doesn't support a base path there yet;
// - writes the root page, which picks the visitor's language, and a redirect
//   from each page's address before the languages (/recipes/forms) to English,
//   both with the link preview of the page they open;
// - repeats each page's title and description as Twitter tags.
// Adapted from razcue/agent-kit.
//
//   node scripts/site-base.mjs <output dir> [--origin https://razcue.github.io] [--base /blue-css/]
import { copyFileSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One file's text with the base path added where Docus left it out. Idempotent. */
export function rewrite(file, text, origin, base) {
  if (base === '/' || !/\.(txt|md|html|xml)$/.test(file)) return text
  const b = base.replace(/^\/?/, '/').replace(/\/?$/, '/')
  // Every same-origin URL needs the base, except a link to the origin itself: the author's website.
  let next = text.replace(new RegExp(`(?<!<a [^>]*href="(?=${esc(origin)}/"))${esc(origin)}/(?!${esc(b.slice(1))})`, 'g'), `${origin}${b}`)
  // Written twice in sitemaps, social images and structured data.
  next = next.replace(new RegExp(`${esc(origin + b)}${esc(b.slice(1, -1))}(?=[/#"])`, 'g'), `${origin}${b.slice(0, -1)}`)
  if (file.endsWith('.html')) next = next.replaceAll('href="/favicon.ico"', `href="${b}favicon.ico"`)
  return next
}

/** The language the root page opens: the first of the browser's that the docs have. */
export function pickLocale(languages) {
  for (const language of languages) {
    const code = String(language).toLowerCase().split('-')[0]
    if (code === 'en' || code === 'es') return code
  }
  return 'en'
}

const metaTags = (html) => [...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)]

/** A page with its title and description for Twitter too: Docus only writes them as Open Graph. Idempotent. */
export function twitterTags(html) {
  if (html.includes('name="twitter:title"')) return html
  return html.replace(/<meta property="og:(title|description)" content="([^"]*)">/g, '$&<meta name="twitter:$1" content="$2">')
}

/** The link preview of a page: apps that show it read the shared address without following its redirect. */
export const previewTags = (html) => metaTags(html)
  .filter(([, name]) => name === 'description' || /^(og|twitter):/.test(name))
  .map(([tag]) => tag)
  .join('\n')

/** A page that sends the visitor on. Works without JavaScript; with it, `script` picks the address. */
function redirectPage(origin, path, script, preview = '') {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Blue CSS</title>
<link rel="canonical" href="${origin}${path}">
${preview}
<script>${script}</script>
<meta http-equiv="refresh" content="0; url=${path}">
</head>
<body><p><a href="${path}">Blue CSS documentation</a></p></body>
</html>
`
}

/** Files to add to the built site, by path: the root page and the redirects. `previewOf(file)`: the target's preview tags. */
export function redirectPages(files, origin, base, previewOf = () => '') {
  const b = base.replace(/^\/?/, '/').replace(/\/?$/, '/')
  const keep = '+ location.search + location.hash'
  const pages = {
    'index.html': redirectPage(origin, `${b}en`, `${pickLocale}
location.replace(${JSON.stringify(b)} + pickLocale(navigator.languages || [navigator.language]) ${keep})`, previewOf('en.html')),
  }
  const to = (path) => redirectPage(origin, `${b}${path}`, `location.replace(${JSON.stringify(b + path)} ${keep})`, previewOf(`${path}.html`))
  // GitHub Pages answers /en with en.html, and /en/ only if this file exists.
  for (const locale of ['en', 'es']) pages[`${locale}/index.html`] = to(locale)
  for (const file of files) {
    const page = /^en\/(.+)\.html$/.exec(file)?.[1]
    if (page && page !== 'index') pages[`${page}.html`] = to(`en/${page}`)
  }
  return pages
}

/**
 * The "not found" page, moving an address without a language to /en before the app starts.
 * Docus does it from inside the app, which then never finishes loading (5.15, i18n 10.8).
 */
export function notFoundPage(html, base) {
  const b = base.replace(/^\/?/, '/').replace(/\/?$/, '/')
  const script = `<script>(function(b){var p=location.pathname.slice(b.length);if(!/^(en|es)(\\/|$)/.test(p))location.replace(b+'en/'+p+location.search+location.hash)})(${JSON.stringify(b)})</script>`
  return html.includes(script) ? html : html.replace(/<head[^>]*>/, (head) => head + script)
}

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))

export function fixBasePath(outDir, origin, base) {
  const changed = []
  for (const path of walk(outDir).filter((p) => /\.(txt|md|html|xml)$/.test(p))) {
    const text = readFileSync(path, 'utf8')
    const rewritten = rewrite(path, text, origin, base)
    const next = path.endsWith('.html') ? twitterTags(rewritten) : rewritten
    if (next !== text) {
      writeFileSync(path, next)
      changed.push(relative(outDir, path))
    }
  }
  return changed
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [dir, ...rest] = process.argv.slice(2)
  const opt = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d)
  if (!dir) {
    console.error('usage: site-base.mjs <output dir> [--origin <url>] [--base /blue-css/]')
    process.exit(2)
  }
  const origin = opt('--origin', process.env.NUXT_SITE_URL || 'https://razcue.github.io')
  const base = opt('--base', process.env.NUXT_APP_BASE_URL || '/')
  const changed = fixBasePath(dir, origin, base)
  const redirects = redirectPages(walk(dir).map((p) => relative(dir, p)), origin, base, (file) => previewTags(readFileSync(join(dir, file), 'utf8')))
  for (const [file, html] of Object.entries(redirects)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true })
    writeFileSync(join(dir, file), html)
  }
  writeFileSync(join(dir, '404.html'), notFoundPage(readFileSync(join(dir, '404.html'), 'utf8'), base))
  // One sitemap per language now; the earlier address keeps answering, with their index.
  copyFileSync(join(dir, 'sitemap_index.xml'), join(dir, 'sitemap.xml'))
  console.log(`site-base: ${changed.length} file(s) rewritten, ${Object.keys(redirects).length} redirect(s)`)
}
