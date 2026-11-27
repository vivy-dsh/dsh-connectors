/**
 * MCP 面板的 HTTP 门面。
 *
 * 与参考插件同形：**一条路由 + op 分派**，body `{op, args}`，回包 `{ok:false,error}` 或原样结果。
 * op 表来自搬运进来的引擎（`host.manager.ops`，键名 `mcpm-*`），这里不复制一份清单。
 * @module dsh-connectors/mcp
 */
import { HttpError, readJsonBody, send } from './http-util.js'

export const MCP_PREFIX = '/dsh-connectors/api/mcp'

/** 导入补丁文本可以到 200K 字符，留一倍余量给 JSON 包装。 */
const MAX_MCP_BODY = 512 * 1024

/**
 * @param {{ dispatch: (op: string, args: object) => Promise<object>, manager: { ops: object }, paths: () => object }} host
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => Promise<void>}
 */
export function createMcpHandler(host) {
  return async function mcpHandler(req, res) {
    if (req.method === 'GET') {
      // 只读自查：能让「页面打不开」时先排除「路由没注册」这一类原因。
      return send(res, 200, { ok: true, ops: Object.keys(host.manager.ops ?? {}), paths: host.paths() })
    }
    if (req.method !== 'POST') {
      return send(res, 405, { ok: false, error: 'MCP 接口只接受 POST {op, args}' })
    }
    let body
    try {
      body = await readJsonBody(req, MAX_MCP_BODY)
    } catch (error) {
      if (error instanceof HttpError) return send(res, error.status, { ok: false, code: error.code, error: error.message })
      return send(res, 400, { ok: false, error: '请求体不是合法 JSON: ' + (error?.message ?? String(error)) })
    }
    const op = String(body?.op ?? '')
    const args = body?.args && typeof body.args === 'object' && !Array.isArray(body.args) ? body.args : {}
    const result = await host.dispatch(op, args)
    const status = result && result.ok === false ? 400 : 200
    return send(res, status, result ?? { ok: true })
  }
}
