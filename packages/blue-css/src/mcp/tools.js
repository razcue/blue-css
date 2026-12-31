import { checkHtml } from './check-html.js'
import { docsPages, getPage } from './docs.js'

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const object = (properties = {}) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })

/** Every tool only reads what ships in this package: no files are written and nothing is sent. */
export const tools = [
  {
    name: 'list-pages',
    title: 'List docs pages',
    description: 'List the Blue CSS docs pages, with the path and a description of each. Call it first when you do not know which page has the answer, then read the page with get-page.',
    inputSchema: object(),
    run: async () => (await docsPages()).map(({ path, title, description }) => `- ${path}: ${title}. ${description}`).join('\n'),
  },
  {
    name: 'get-page',
    title: 'Read a docs page',
    description: 'Read one Blue CSS docs page as Markdown. Pages under /recipes have HTML to copy: app shell, forms, tables, cards, overlays, ARIA widgets.',
    inputSchema: object({ path: { type: 'string', description: 'A path from list-pages, for example /recipes/forms' } }),
    run: async ({ path }) => (await getPage(path)).content,
  },
  {
    name: 'check-html',
    title: 'Check HTML',
    description: 'Check HTML written for Blue CSS, a page or a part of one. Returns `problems` (line, element, problem and fix: elements used for the wrong thing, fields without a label, data-* values that do not exist), `notes`, and `styles`: the Blue CSS modules it uses. Use it on HTML you wrote or changed, and fix every problem. For Vue, send the template; for JSX, send the HTML it renders.',
    inputSchema: object({ html: { type: 'string', description: 'The HTML itself, not a file name' } }),
    run: ({ html }) => JSON.stringify(checkHtml(html), null, 2),
  },
].map((tool) => ({ ...tool, annotations }))
