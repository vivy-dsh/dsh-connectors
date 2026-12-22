import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createSkillsHandler, createSkillsManager, SKILLS_PREFIX } from './skills.js'
import { createMcpHandler, MCP_PREFIX } from './mcp.js'
import { createMcpHost } from './mcp/host.js'
import { send } from './http-util.js'

export const name = 'dsh-connectors'
export const inject = ['webServer', 'connection', 'agents', 'tools']

/** 当前 profile：`cordis.patch.yml` 在哪个 profile 目录下就拿哪个（本仓是 `superagent-local`）。 */
function resolveProfileName(root) {
  let names = []
  try {
    names = readdirSync(join(root, 'profiles'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .filter((entry) => existsSync(join(root, 'profiles', entry, 'cordis.patch.yml')))
  } catch {
    names = []
  }
  const fromEnv = process.env.DSH_PROFILE
  if (fromEnv && names.includes(fromEnv)) return fromEnv
  if (names.includes('superagent-local')) return 'superagent-local'
  if (names.length > 0) return names[0]
  return 'default'
}

export function apply(ctx) {
  const root = process.env.DSH_HOME
  const dir = join(root, 'connectors')
  mkdirSync(dir, { recursive: true })
  const skills = createSkillsManager({ dshHome: root, cwd: process.cwd(), service: ctx.get('skills') })
  const skillsHandler = createSkillsHandler(skills)
  const mcpHost = createMcpHost({ dshHome: root, profileName: resolveProfileName(root), tools: ctx.get('tools') })
  const mcpHandler = createMcpHandler(mcpHost)
  const connection = ctx.get('connection')
  const webServer = ctx.get('webServer')
  /** 面板只接受本机会话的同源请求；POST/PUT 还要求同源 Origin。 */
  const localGuard = (req) => {
    const host = String(req.headers.host ?? '').toLowerCase()
    if (!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host)) {
      return { status: 403, error: '只接受本机访问' }
    }
    if (!connection) return { status: 503, error: '会话验证不可用' }
    const rejection = typeof connection.requestRejection === 'function' ? connection.requestRejection(req) : undefined
    if (rejection != null && rejection !== false) {
      return { status: typeof rejection === 'number' ? rejection : 403, error: '会话未通过验证' }
    }
    if ((req.method === 'POST' || req.method === 'PUT') && !['http://' + host, 'https://' + host].includes(req.headers.origin)) {
      return { status: 403, error: '跨站请求被拒绝' }
    }
    return null
  }
  const disposeSkills = webServer.register({
    kind: 'prefix', path: SKILLS_PREFIX,
    async handler(req, res) {
      const blocked = localGuard(req)
      if (blocked) return send(res, blocked.status, { error: blocked.error })
      const host = String(req.headers.host ?? '').toLowerCase()
      return skillsHandler(req, res, new URL(req.url, 'http://' + host))
    },
  })
  const disposeMcp = webServer.register({
    kind: 'prefix', path: MCP_PREFIX,
    async handler(req, res) {
      const blocked = localGuard(req)
      if (blocked) return send(res, blocked.status, { error: blocked.error })
      return mcpHandler(req, res)
    },
  })
  // MCP 工具可见性只在 agent 作用域生效（`tools.restrict` 拒绝全局限制），
  // 所以停用表要逐个 agent 应用：启动期扫一遍 + 跟随 agent/created / agent/disposed。
  ctx.effect(() => {
    Promise.resolve()
      .then(() => mcpHost.warmUp())
      .catch(() => { /* 预热失败由引擎自己记 unknown 状态，面板会显示并允许重置 */ })
    // 执行侧那一半：`restrict` 只让工具「看不见」，而工具名可能被宿主归一化、或被别的路径拿到，
    // 所以停用的工具还要在调用前被拒一次（与参考实现的 tools.guard 同一语义）。
    const toolsService = ctx.get('tools')
    const stopGuard = typeof toolsService?.guard === 'function'
      ? toolsService.guard((execution) => {
        const toolName = String(execution?.name ?? '')
        if (!toolName.startsWith('mcp__')) return undefined
        try {
          return mcpHost.manager.isToolDisabled(toolName) ? `MCP 工具「${toolName}」已在技能与连接器面板里停用` : undefined
        } catch {
          return undefined
        }
      })
      : null
    const stopCreated = typeof ctx.on === 'function' ? ctx.on('agent/created', (payload) => mcpHost.attachAgent(payload?.agent)) : null
    const stopDisposed = typeof ctx.on === 'function' ? ctx.on('agent/disposed', (payload) => mcpHost.detachAgent(payload?.agent)) : null
    try {
      for (const agent of ctx.get('agents')?.list?.() ?? []) mcpHost.attachAgent(agent)
    } catch {
      /* agents 服务不可用时就只靠事件 */
    }
    return () => {
      stopCreated?.()
      stopDisposed?.()
      stopGuard?.()
      mcpHost.dispose()
    }
  }, 'MCP 工具可见性与执行拦截')
  ctx.effect(() => () => {
    disposeSkills()
    disposeMcp()
  }, '技能与连接器 routes')
}