import { readFile } from 'node:fs/promises'

/** Written by scripts/build-docs.mjs when the package is built. */
const file = new URL('../../dist/docs.json', import.meta.url)

let pages
/** @returns {Promise<{ path: string, title: string, description: string, content: string }[]>} */
export async function docsPages() {
  pages ??= JSON.parse(await readFile(file, 'utf8'))
  return pages
}

/** Accepts `/recipes/forms`, `recipes/forms`, `/en/recipes/forms` and the page's address on the site. */
export const normalizePath = (path) =>
  `/${path.trim().replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '').replace(/^\/?blue-css(?=\/)/, '').replace(/^\/?(?:en|es)(?=\/)/, '').replace(/\.md$/, '').replace(/^\/+|\/+$/g, '')}`

export async function getPage(path) {
  const wanted = normalizePath(path)
  const page = (await docsPages()).find((p) => p.path === wanted)
  if (!page) throw new Error(`There is no docs page at ${path}. Call list-pages to see the paths.`)
  return page
}
