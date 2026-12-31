import { createInterface } from 'node:readline'
import { tools } from './tools.js'

/**
 * MCP over stdio: one JSON-RPC message per line, in and out.
 * Three read-only tools need little of the protocol, so there is no SDK to install.
 * The tests connect the official client.
 */
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

const INSTRUCTIONS = 'Blue CSS styles semantic, accessible HTML without classes. Before writing HTML for it, read the closest page under /recipes with get-page. After writing or changing HTML, pass it to check-html and fix every problem.'

class RpcError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

/** What is wrong with a tool's arguments, or undefined. */
function invalid({ required, properties }, args) {
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return 'the arguments must be an object'
  const missing = required.filter((name) => !(name in args))
  if (missing.length) return `missing ${missing.map((name) => `\`${name}\``).join(', ')}`
  const wrong = required.find((name) => typeof args[name] !== properties[name].type)
  return wrong && `\`${wrong}\` must be a ${properties[wrong].type}`
}

const text = (value) => [{ type: 'text', text: value }]

async function callTool({ name, arguments: args = {} } = {}) {
  const tool = tools.find((t) => t.name === name)
  if (!tool) throw new RpcError(-32602, `Unknown tool: ${name}. The tools are ${tools.map((t) => t.name).join(', ')}.`)
  // Errors go back as a result, so the model reads them and can correct the call.
  const wrong = invalid(tool.inputSchema, args)
  if (wrong) return { content: text(`${name}: ${wrong}.`), isError: true }
  try {
    return { content: text(await tool.run(args)) }
  } catch (error) {
    return { content: text(error.message), isError: true }
  }
}

/** @param {string} version of the package */
export function createHandler(version) {
  const methods = {
    initialize: (params) => ({
      protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'blue-css', title: 'Blue CSS', version },
      instructions: INSTRUCTIONS,
    }),
    ping: () => ({}),
    'tools/list': () => ({ tools: tools.map(({ run, ...tool }) => tool) }),
    'tools/call': callTool,
  }

  /** The answer to one message; undefined for notifications and responses. */
  return async function handle(message) {
    const { id = null, method, params } = message ?? {}
    if (typeof method !== 'string') {
      if (message && ('result' in message || 'error' in message)) return undefined
      return { jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid request' } }
    }
    if (id === null) return undefined
    try {
      if (!Object.hasOwn(methods, method)) throw new RpcError(-32601, `Method not found: ${method}`)
      return { jsonrpc: '2.0', id, result: await methods[method](params) }
    } catch (error) {
      return { jsonrpc: '2.0', id, error: { code: error.code ?? -32603, message: error.message } }
    }
  }
}

/** Answer messages from `input` until it ends. */
export async function serve({ version, input = process.stdin, output = process.stdout }) {
  const handle = createHandler(version)
  for await (const line of createInterface({ input })) {
    if (!line.trim()) continue
    let message
    try {
      message = JSON.parse(line)
    } catch {
      output.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`)
      continue
    }
    // Clients of the 2025-03-26 version may send several messages at once.
    const answers = Array.isArray(message)
      ? (await Promise.all(message.map(handle))).filter(Boolean)
      : await handle(message)
    if (Array.isArray(answers) ? answers.length : answers) output.write(`${JSON.stringify(answers)}\n`)
  }
}
