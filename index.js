import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createGoogleConnection } from './google-connection.js'
import { registerGoogleMailTools } from './google-mail-tools.js'
import { createGmailSource, gmailWatchStatus } from './gmail-source.js'
import { createMailFilterHandler, FilterError, generateFilterPlan } from './mail-filter.js'
import { createSkillsHandler, createSkillsManager, SKILLS_PREFIX } from './skills.js'
import { createMcpHandler, MCP_PREFIX } from './mcp.js'
import { createMcpHost } from './mcp/host.js'
import { readJsonBody, send } from './http-util.js'

export const name = 'dsh-connectors'
export const inject = ['webServer', 'connection', 'credentials', 'agents', 'tools']
const prefix = '/dsh-connectors/api/google'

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

function packagedClient() {
  try {
    return JSON.parse(readFileSync(new URL('./google-client.json', import.meta.url), 'utf8')).installed ?? {}
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return {}
  }
}

export function apply(ctx) {
  const root = process.env.DSH_HOME
  const dir = join(root, 'connectors')
  mkdirSync(dir, { recursive: true })
  const envId = process.env.DIVA_GOOGLE_CLIENT_ID
  const envSecret = process.env.DIVA_GOOGLE_CLIENT_SECRET
  const desktop = envId || envSecret ? { client_id: envId, client_secret: envSecret } : packagedClient()
  const google = createGoogleConnection({
    dbPath: join(dir, 'google.sqlite'),
    credentials: ctx.get('credentials'),
    client: {
      id: desktop.client_id,
      secret: desktop.client_secret,
    },
    async timeZone() {
      try {
        const config = JSON.parse(await readFile(join(root, 'daily', 'config.json'), 'utf8'))
        new Intl.DateTimeFormat('en', { timeZone: config.timeZone })
        return config.timeZone ?? 'Asia/Shanghai'
      } catch {
        return 'Asia/Shanghai'
      }
    },
  })
  ctx.provide('googleBriefing', {
    async availability() {
      const { gmail, calendar } = await google.status()
      return { gmail: gmail.granted && gmail.enabled, calendar: calendar.granted && calendar.enabled }
    },
    searchMail: google.searchMail,
    calendar: google.calendarBusyAt,
  })
  ctx.provide('googleUserInsight', {
    async account() {
      const { account, gmail } = await google.status()
      return account && gmail.granted && gmail.enabled
        ? createHash('sha256').update(account.toLowerCase()).digest('hex') : null
    },
    searchMail: google.searchMail,
  })
  const unregisterMailTools = registerGoogleMailTools(ctx, google, () => gmailWatchStatus(ctx, google))
  const sourceScope = createGmailSource(ctx, google)
  /** Superagent 的 settings 是唯一写入口；它没起来时明说，不退化成写文件。 */
  const orchestrator = () => {
    const service = ctx.get('orchestrator')
    if (!service?.settings) throw new FilterError('source_missing', 503, 'Superagent 还没就绪，暂时不能写筛选')
    return service
  }
  const mailFilter = createMailFilterHandler({
    readBlock: () => orchestrator().settings.block('source:gmail'),
    saveBlock: (value, revision) => orchestrator().settings.save('source:gmail', value, revision, 'panel'),
    async generate(preference, signal) {
      const llm = ctx.get('llm')
      if (typeof llm?.stream !== 'function') throw new FilterError('llm_unavailable', 503, 'LLM 服务还没就绪，稍后再试')
      return generateFilterPlan({
        preference,
        selection: ctx.get('agentDefaultModel')?.currentSelection?.(),
        stream: llm.stream.bind(llm),
        signal,
      })
    },
  })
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
    const rejection = connection.requestRejection(req)
    if (rejection != null && rejection !== false) {
      return { status: typeof rejection === 'number' ? rejection : 403, error: '会话未通过验证' }
    }
    if ((req.method === 'POST' || req.method === 'PUT') && !['http://' + host, 'https://' + host].includes(req.headers.origin)) {
      return { status: 403, error: '跨站请求被拒绝' }
    }
    return null
  }
  const dispose = webServer.register({
    kind: 'prefix', path: prefix,
    async handler(req, res) {
      const blocked = localGuard(req)
      if (blocked) return send(res, blocked.status, { error: blocked.error })
      const host = String(req.headers.host ?? '').toLowerCase()
      const url = new URL(req.url, 'http://' + host)
      if (url.pathname === prefix + '/mail-filter') {
        try {
          const { account } = await google.status()
          const body = req.method === 'POST' ? await readJsonBody(req) : undefined
          const result = await mailFilter({ method: req.method, body, connected: Boolean(account) })
          return send(res, result.status, result.body)
        } catch (error) {
          const status = Number.isInteger(error?.status) ? error.status : 400
          return send(res, status, {
            ok: false,
            code: error?.code ?? 'bad_request',
            message: error?.message ?? String(error),
          })
        }
      }
      try {
        const operation = url.pathname.slice(prefix.length)
        if (req.method === 'POST') {
          switch (operation) {
            case '/connect': await google.start(); break
            case '/cancel': google.cancel(); break
            case '/disconnect': await google.disconnect(); break
            case '/gmail/sync': await google.sync(); break
            case '/calendar/check': await google.checkCalendar(); break
            case '/gmail/enabled':
            case '/calendar/enabled': {
              const value = url.searchParams.get('value')
              if (value !== 'true' && value !== 'false') return send(res, 400, { error: '无效开关值' })
              await google.enable(operation.split('/')[1], value === 'true')
              break
            }
            default: return send(res, 404, { error: '未知操作' })
          }
        } else if (req.method !== 'GET' || operation !== '/status') {
          return send(res, 404, { error: '未知操作' })
        }
        return send(res, 200, await google.status())
      } catch (error) {
        return send(res, 400, { error: error.message })
      }
    },
  })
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
  ctx.effect(() => {
    const timer = setInterval(() => google.tick(), 15_000).unref()
    google.tick()
    return async () => {
      clearInterval(timer)
      dispose()
      disposeSkills()
      disposeMcp()
      unregisterMailTools()
      try { await sourceScope?.dispose() }
      finally { await google.close() }
    }
  }, 'Google connector routes and polling')
}
