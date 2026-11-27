/**
 * 连接器面板共用的 HTTP 小工具。宿主路由与技能路由都只要「本机、同源、小体量」这三条约束。
 * @module dsh-connectors/http-util
 */

/** 带状态码的请求错误；路由层原样把它翻成响应。 */
export class HttpError extends Error {
  /**
   * @param {number} status HTTP 状态码
   * @param {string} code 机器可读的错误码
   * @param {string} message 给用户看的中文原因
   */
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

/**
 * 写一个 JSON 响应。
 * @param {import('node:http').ServerResponse} res 响应对象
 * @param {number} code HTTP 状态码
 * @param {unknown} body 可序列化的响应体
 */
export function send(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/**
 * 读一个 JSON 对象请求体；空体当 `{}`，超限或非对象抛 {@link HttpError}。
 * @param {import('node:http').IncomingMessage} req 请求对象
 * @param {number} maxBytes 请求体上限
 * @returns {Promise<Record<string, unknown>>} 解析后的对象
 */
export async function readJsonBody(req, maxBytes = 64 * 1024) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) throw new HttpError(413, 'body_too_large', '请求体过大')
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString('utf8').trim()
  if (text === '') return {}
  const value = JSON.parse(text)
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}
