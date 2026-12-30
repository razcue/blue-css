import assert from 'node:assert/strict'
import { test } from 'node:test'
import { notFoundPage, pickLocale, previewTags, redirectPages, rewrite, twitterTags } from './site-base.mjs'

const origin = 'https://razcue.github.io'

test('adds the base path to same-origin URLs and the favicon, once', () => {
  const md = '- [Intro](https://razcue.github.io/raw/intro.md)'
  const once = rewrite('llms.txt', md, origin, '/blue-css/')
  assert.equal(once, '- [Intro](https://razcue.github.io/blue-css/raw/intro.md)')
  assert.equal(rewrite('llms.txt', once, origin, '/blue-css/'), once)

  const html = '<link rel="icon" href="/favicon.ico">'
  assert.equal(rewrite('index.html', html, origin, '/blue-css/'), '<link rel="icon" href="/blue-css/favicon.ico">')
})

test('links to the origin itself are left alone, sitemaps and structured data get the base path once', () => {
  const author = '<a class="x" href="https://razcue.github.io/" target="_blank">'
  assert.equal(rewrite('en.html', author, origin, '/blue-css/'), author)
  assert.equal(rewrite('en.html', '<link rel="canonical" href="https://razcue.github.io/">', origin, '/blue-css/'), '<link rel="canonical" href="https://razcue.github.io/blue-css/">')
  assert.equal(rewrite('en.html', '"@id":"https://razcue.github.io/blue-css/blue-css#website"', origin, '/blue-css/'), '"@id":"https://razcue.github.io/blue-css#website"')
  assert.equal(rewrite('es.xml', '<loc>https://razcue.github.io/blue-css/blue-css/es</loc>', origin, '/blue-css/'), '<loc>https://razcue.github.io/blue-css/es</loc>')
})

test('leaves root deployments and other files alone', () => {
  assert.equal(rewrite('llms.txt', 'https://razcue.github.io/x', origin, '/'), 'https://razcue.github.io/x')
  assert.equal(rewrite('app.js', 'https://razcue.github.io/x', origin, '/blue-css/'), 'https://razcue.github.io/x')
})

test('docs.R2.S1 a Spanish browser gets the Spanish home page', () => {
  assert.equal(pickLocale(['es-MX', 'en-US']), 'es')
})

test('docs.R2.S2 other languages get English', () => {
  assert.equal(pickLocale(['fr-FR']), 'en')
  assert.equal(pickLocale([]), 'en')
  assert.equal(pickLocale(['fr-FR', 'es', 'en']), 'es')
})

test('docs.R2.S3 docs.R3.S1 the root and the earlier addresses redirect, also without JavaScript', () => {
  const pages = redirectPages(['en.html', 'en/recipes/forms.html', 'es/recipes/forms.html', '404.html'], origin, '/blue-css/')
  assert.deepEqual(Object.keys(pages).sort(), ['en/index.html', 'es/index.html', 'index.html', 'recipes/forms.html'])
  assert.match(pages['index.html'], /http-equiv="refresh" content="0; url=\/blue-css\/en"/)
  assert.match(pages['recipes/forms.html'], /http-equiv="refresh" content="0; url=\/blue-css\/en\/recipes\/forms"/)
})

test('docs.R9.S1 docs.R9.S2 redirects carry the preview of the page they open, for Twitter too', () => {
  const page = twitterTags('<meta name="viewport" content="x"><meta name="description" content="D"><meta property="og:title" content="T"><meta property="og:description" content="D">')
  assert.equal(twitterTags(page), page)
  const pages = redirectPages(['en.html', 'en/recipes/forms.html'], origin, '/blue-css/', (file) => `${file}\n${previewTags(page)}`)
  assert.match(pages['index.html'], /en\.html\n<meta name="description" content="D">\n<meta property="og:title" content="T">\n<meta name="twitter:title" content="T">/)
  assert.match(pages['recipes/forms.html'], /en\/recipes\/forms\.html\n/)
  assert.doesNotMatch(pages['index.html'], /viewport/)
})

test('docs.R3.S3 the not found page moves an address without a language to English, once', () => {
  const html = notFoundPage('<html><head><title>x</title></head></html>', '/blue-css/')
  assert.equal(notFoundPage(html, '/blue-css/'), html)
  const script = /<script>(.*)<\/script>/.exec(html)[1]
  const visit = (pathname) => {
    let to
    new Function('location', script)({ pathname, search: '', hash: '', replace: (url) => (to = url) })
    return to
  }
  assert.equal(visit('/blue-css/recipes/nothing'), '/blue-css/en/recipes/nothing')
  assert.equal(visit('/blue-css/es/recipes/nada'), undefined)
  assert.equal(visit('/blue-css/establish'), '/blue-css/en/establish')
})
