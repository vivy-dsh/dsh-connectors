import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { execFile } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { createGoogleAssistant, GOOGLE_SCOPES } from './google-assistant.js'
import { defaultGmailPollSeconds, gmailTrigger } from './gmail-source.js'

const credential = 'DIVA_GOOGLE_CONNECTION'
const scopes = ['openid', 'email', ...GOOGLE_SCOPES]
const oauthTimeout = 5 * 60_000

function launchBrowser(url) {
  const [command, args] = process.platform === 'win32'
    ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]
  return new Promise((resolve, reject) => {
    execFile(command, args, { windowsHide: true, timeout: 15000 }, error => {
      if (error) reject(new Error('无法打开默认浏览器'))
      else resolve()
    })
  })
}

export function todayRange(timeZone, time) {
  const formatter = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' })
  const day = formatter.format(time)
  // Search each local-day boundary independently to handle DST days.
  function boundary(low, high, predicate) {
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2)
      if (predicate(formatter.format(mid))) high = mid
      else low = mid
    }
    return high
  }
  const span = 36 * 60 * 60_000
  return {
    start: boundary(time - span, time, date => date >= day),
    end: boundary(time, time + span, date => date > day),
  }
}

export function createGoogleConnection({
  dbPath, credentials, client = {}, fetch = globalThis.fetch, now = Date.now,
  openBrowser = launchBrowser, timeout = oauthTimeout, timeZone = async () => Intl.DateTimeFormat().resolvedOptions().timeZone,
}) {
  const db = new DatabaseSync(dbPath)
  db.exec('CREATE TABLE IF NOT EXISTS state (id TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS messages (account TEXT, id TEXT, thread TEXT, received TEXT, PRIMARY KEY(account, id))')
  const read = db.prepare('SELECT value FROM state WHERE id = ?')
  const save = db.prepare('INSERT INTO state VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value')
  const insert = db.prepare('INSERT OR IGNORE INTO messages VALUES (?, ?, ?, ?)')
  db.exec('CREATE TABLE IF NOT EXISTS gmail_outbox (account TEXT NOT NULL, id TEXT NOT NULL, trigger TEXT NOT NULL, PRIMARY KEY(account, id))')
  const enqueue = db.prepare('INSERT OR IGNORE INTO gmail_outbox VALUES (?, ?, ?)')
  const outbox = db.prepare('SELECT id, trigger FROM gmail_outbox WHERE account = ? ORDER BY rowid LIMIT 100')
  const delivered = db.prepare('DELETE FROM gmail_outbox WHERE account = ? AND id = ?')
  let source
  const get = (account, capability) => JSON.parse(read.get(account + ':' + capability)?.value ?? '{}')
  const set = (account, capability, value) => save.run(account + ':' + capability, JSON.stringify(value))
  const configured = Boolean(client.id && client.secret)
  let pending
  let authError = null
  let cached
  let queue = Promise.resolve()
  let closed = false
  let scheduled = false
  const busy = new Set()

  function serial(operation) {
    const next = queue.then(() => {
      if (closed) throw new Error('Google 连接已关闭')
      return operation()
    })
    queue = next.catch(() => {})
    return next
  }

  async function account() {
    const resolved = await credentials.resolve(credential)
    return resolved?.value ? JSON.parse(resolved.value) : null
  }

  async function getToken(fields, signal) {
    const timeout = AbortSignal.timeout(20000)
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', redirect: 'error', signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      body: new URLSearchParams({ client_id: client.id, client_secret: client.secret, ...fields }),
    })
    const result = await response.json()
    if (result.error === 'invalid_grant') throw Object.assign(new Error('请重新连接 Google 账号'), { status: 401 })
    if (!response.ok || !result.access_token) throw new Error('Google 令牌请求失败')
    return result
  }

  function setToken(result, subject) {
    cached = { subject, value: result.access_token, expires: now() + (Number(result.expires_in) || 0) * 1000 }
  }

  function api(owner) {
    return createGoogleAssistant({ fetch, now, token: async signal => {
      if (cached?.subject === owner.id && cached.expires > now() + 30000) return cached.value
      const result = await getToken({ grant_type: 'refresh_token', refresh_token: owner.refresh }, signal)
      if (result.refresh_token) {
        await credentials.set(credential, JSON.stringify({ ...owner, refresh: result.refresh_token }))
      }
      setToken(result, owner.id)
      return cached.value
    } })
  }

  async function status() {
    const stored = await account()
    const owner = stored?.clientId === client.id ? stored : null
    function capability(name, index) {
      const state = owner ? get(owner.id, name) : {}
      return {
        granted: Boolean(owner?.scopes.includes(GOOGLE_SCOPES[index])),
        enabled: state.enabled ?? true,
        lastSuccess: state.lastSuccess ?? null,
        error: state.error ?? null,
        running: busy.has(name),
        ...(name === 'gmail' ? { added: state.added ?? null } : { availability: state.availability ?? null }),
      }
    }
    return {
      configured, pending: Boolean(pending), authError, account: owner?.email ?? null,
      gmail: capability('gmail', 0), calendar: capability('calendar', 1),
    }
  }

  function stop(flow = pending) {
    if (!flow || flow !== pending) return
    pending = null
    clearTimeout(flow.timeout)
    flow.server.close()
  }

  async function start() {
    if (!configured) throw new Error('安装缺少 Google OAuth 桌面客户端配置')
    if (pending) return
    authError = null
    const state = randomBytes(32).toString('base64url')
    const verifier = randomBytes(32).toString('base64url')
    const server = createServer((req, res) => void callback(req, res))
    const flow = { server, timeout: null, consumed: false }
    pending = flow
    let redirect
    async function callback(req, res) {
      const path = new URL(req.url ?? '/', 'http://127.0.0.1')
      const code = path.searchParams.get('code')
      const denied = path.searchParams.get('error')
      const valid = req.method === 'GET' && path.pathname === '/google/callback'
        && path.searchParams.get('state') === state && (code || denied)
      if (!valid || flow !== pending || flow.consumed) {
        res.writeHead(400).end('Invalid Google callback.')
        return
      }
      flow.consumed = true
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' })
        .end('请返回 DIVA 查看 Google 连接结果。')
      try {
        if (denied) throw new Error('Google 授权已取消或被拒绝')
        await serial(async () => {
          if (pending !== flow) return
          const result = await getToken({
            grant_type: 'authorization_code', code, redirect_uri: redirect, code_verifier: verifier,
          })
          const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: { authorization: 'Bearer ' + result.access_token },
            redirect: 'error', signal: AbortSignal.timeout(15000),
          })
          if (!response.ok) throw new Error('无法确认 Google 账号')
          const user = await response.json()
          if (!user.sub || !user.email || user.email_verified !== true || !result.refresh_token) {
            throw new Error('Google 未返回已验证的账号或离线授权，请重新连接')
          }
          if (pending !== flow || closed) return
          await credentials.set(credential, JSON.stringify({
            id: user.sub, email: user.email, refresh: result.refresh_token, clientId: client.id,
            scopes: (result.scope ?? '').split(/\s+/),
          }))
          setToken(result, user.sub)
          for (const capability of ['gmail', 'calendar']) {
            set(user.sub, capability, { ...get(user.sub, capability), error: null })
          }
        })
      } catch (error) {
        if (flow === pending) authError = error.message
      } finally {
        stop(flow)
      }
    }
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening')
      if (flow !== pending) {
        server.close()
        return
      }
      server.unref()
      redirect = 'http://127.0.0.1:' + server.address().port + '/google/callback'
      flow.timeout = setTimeout(() => {
        authError = 'Google 授权已超时，请重新连接'
        stop(flow)
      }, timeout).unref()
      const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
      url.search = new URLSearchParams({
        client_id: client.id, redirect_uri: redirect, response_type: 'code',
        scope: scopes.join(' '), access_type: 'offline', prompt: 'consent select_account',
        code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url'), state,
      })
      await openBrowser(url.href)
    } catch (error) {
      stop(flow)
      throw error
    }
  }

  async function withCapability(name, index, operation, automatic = false) {
    if (busy.has(name)) return
    busy.add(name)
    try {
      await serial(async () => {
        const owner = await account()
        if (!owner || owner.clientId !== client.id || !owner.scopes.includes(GOOGLE_SCOPES[index])) {
          if (automatic) return
          throw new Error('请先连接 Google 并授予权限')
        }
        const state = get(owner.id, name)
        const interval = (source?.pollSeconds?.() ?? defaultGmailPollSeconds) * 1000
        if (state.enabled === false || (automatic && now() - (state.attempt ?? -Infinity) < interval)) {
          if (automatic) return
          throw new Error('请先启用该能力')
        }
        const attempt = now()
        set(owner.id, name, { ...state, attempt })
        try {
          const result = await operation(api(owner), state, owner)
          set(owner.id, name, { ...state, ...result, attempt, lastSuccess: now(), error: null })
        } catch (error) {
          if (error.status === 401) cached = null
          set(owner.id, name, { ...get(owner.id, name), attempt, error: error.message })
        }
      })
    } finally {
      busy.delete(name)
    }
  }

  function capture(account, message, backfill) {
    if (!message.id) return 0
    db.exec('BEGIN')
    try {
      const saved = insert.run(account, message.id, message.threadId ?? null, message.internalDate ?? null)
      if (saved.changes && !backfill && source?.enabled() !== false) {
        const trigger = gmailTrigger(account, message, new Date(now()).toISOString())
        enqueue.run(account, trigger.id, JSON.stringify(trigger))
      }
      db.exec('COMMIT')
      return backfill ? 0 : Number(saved.changes)
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  async function forward(account) {
    const target = source
    if (!target?.enabled()) return
    for (const row of outbox.all(account)) {
      if (target !== source || !target.enabled()) return
      const result = await target.receive(JSON.parse(row.trigger))
      if (!['stored', 'duplicate', 'filtered'].includes(result)) throw new Error('未收到 Superagent 的入站回执')
      delivered.run(account, row.id)
    }
  }

  async function sync(automatic = false) {
    try {
      if (automatic && source?.enabled() === false) return
      return await withCapability('gmail', 0, async (google, state, owner) => {
        let added = 0
        const cursor = await google.syncInbox(state.cursor, (message, { backfill }) => {
          added += capture(owner.id, message, backfill)
        })
        // Persist the provider cursor independently of dispatch. The outbox survives either failure.
        set(owner.id, 'gmail', { ...state, cursor, added, attempt: now() })
        await forward(owner.id)
        return { cursor, added }
      }, automatic)
    } finally {
      await source?.report().catch(() => {})
    }
  }

  async function readCapability(name, index, operation, signal) {
    return serial(async () => {
      signal?.throwIfAborted()
      const owner = await account()
      if (!owner || owner.clientId !== client.id || !owner.scopes.includes(GOOGLE_SCOPES[index])) {
        if (name === 'calendar') throw new Error('请先授予 Google Calendar 忙闲权限')
        throw new Error('请在「技能与连接器 → 内置能力」连接 Google 并授予 Gmail 只读权限')
      }
      if (get(owner.id, name).enabled === false) throw new Error(name === 'gmail'
        ? 'Gmail 已暂停，请先在「内置能力」启用 Gmail' : 'Google Calendar 已暂停')
      try {
        return await operation(api(owner))
      } catch (error) {
        if (error.status === 401) {
          cached = null
          throw new Error('Google 授权已失效，请在「内置能力」重新授权 Google')
        }
        throw error
      }
    })
  }

  return {
    status, start, sync,
    attachSource(adapter) {
      source = adapter
      void adapter.report().catch(() => {})
      return () => { if (source === adapter) source = undefined }
    },
    searchMail: (query, limit, signal) => readCapability('gmail', 0, async google => ({ messages: await google.searchMail(query, limit, signal) }), signal),
    readMail: (id, signal) => readCapability('gmail', 0, google => google.readMail(id, signal), signal),
    calendarBusyAt(time, zone, signal) {
      const { start, end } = todayRange(zone, time)
      return readCapability('calendar', 1, google => google.busyBetween(start, end, signal), signal)
    },
    cancel() { stop(); authError = null },
    disconnect() {
      stop()
      return serial(async () => {
        await credentials.unset(credential)
        cached = null
        authError = null
      })
    },
    enable(name, enabled) {
      return serial(async () => {
        const owner = await account()
        if (!owner || owner.clientId !== client.id) throw new Error('请先连接 Google')
        set(owner.id, name, { ...get(owner.id, name), enabled })
      })
    },
    checkCalendar() {
      return withCapability('calendar', 1, async google => {
        const zone = await timeZone()
        const { start, end } = todayRange(zone, now())
        return { availability: { start, end, zone, busy: await google.busyBetween(start, end) } }
      })
    },
    tick() {
      if (scheduled || closed) return
      scheduled = true
      void sync(true).catch(() => {}).finally(() => { scheduled = false })
    },
    async close() {
      closed = true
      stop()
      await queue
      db.close()
    },
  }
}
