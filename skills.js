/**
 * 技能真实管理。清单读宿主技能注册表（`ctx.get('skills').snapshot()`），写操作只落在
 * `$DSH_HOME/skills`：启停写回 SKILL.md 的 `disable-model-invocation` / `user-invocable`，
 * 宿主 watcher 负责把变化送进下一轮目录；编辑/新建/删除/复制都只动这个可写根。
 * 插件与外部目录里的技能只读展示，可复制成自己的副本。
 * @module dsh-connectors/skills
 */
import { existsSync } from 'node:fs'
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { HttpError, readJsonBody, send } from './http-util.js'

const PREFIX = '/dsh-connectors/api/skills'
const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_FILE_BYTES = 256 * 1024
const MAX_DESCRIPTION = 500
const TRUTHY = new Set(['true', 'yes', 'on', '1'])
const FALSY = new Set(['false', 'no', 'off', '0'])

/** 技能管理自己的错误；路由层按 status 返回。 */
class SkillsError extends HttpError {
  /**
   * @param {string} code 机器可读的错误码
   * @param {number} status HTTP 状态码
   * @param {string} message 给用户看的原因
   */
  constructor(code, status, message) {
    super(status, code, message)
  }
}

/**
 * 切出 YAML frontmatter 正文与 Markdown 体。
 * @param {string} text 完整 SKILL.md 文本
 * @returns {{ raw: string, body: string } | null} 没有 frontmatter 时返回 null
 */
export function splitFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (!match) return null
  return { raw: match[1], body: text.slice(match[0].length) }
}

/**
 * 读顶层标量 frontmatter。只认 `key: value` 单行；嵌套与列表交给宿主解析。
 * @param {string} text 完整 SKILL.md 文本
 * @returns {Record<string, string> | null} 没有 frontmatter 时返回 null
 */
export function readFrontmatter(text) {
  const parts = splitFrontmatter(text)
  if (!parts) return null
  const data = {}
  for (const line of parts.raw.split(/\r?\n/)) {
    const match = /^([A-Za-z][A-Za-z0-9_-]*):[ \t]*(.*)$/.exec(line)
    if (!match) continue
    let value = match[2].trim()
    if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    data[match[1]] = value
  }
  return data
}

/**
 * 改写顶层 frontmatter 的一个键；`undefined` 表示删掉这个键（回到宿主默认值）。
 * @param {string} text 完整 SKILL.md 文本
 * @param {string} key frontmatter 键名
 * @param {string | undefined} value 新值；undefined 删除
 * @returns {string | null} 改写后的文本；没有 frontmatter 时返回 null
 */
export function writeFrontmatter(text, key, value) {
  const parts = splitFrontmatter(text)
  if (!parts) return null
  const lines = parts.raw.split(/\r?\n/)
  const pattern = new RegExp(`^${key}:`)
  const index = lines.findIndex((line) => pattern.test(line))
  if (value === undefined) {
    if (index >= 0) lines.splice(index, 1)
  } else if (index >= 0) {
    lines[index] = `${key}: ${value}`
  } else {
    lines.push(`${key}: ${value}`)
  }
  return `---\n${lines.join('\n')}\n---\n${parts.body}`
}

/** YAML 单行标量的安全写法：只有明显安全的裸值才不加引号。 */
function yamlScalar(value) {
  return /^[A-Za-z0-9\u4e00-\u9fa5][^:#\r\n]*$/.test(value) ? value : JSON.stringify(value)
}

function parseFlag(value, fallback) {
  if (value === undefined) return fallback
  const normalized = String(value).trim().toLowerCase()
  if (TRUTHY.has(normalized)) return true
  if (FALSY.has(normalized)) return false
  return fallback
}

function slash(path) {
  return String(path).replace(/\\/g, '/')
}

/**
 * 建一个技能管理器。
 * @param {object} options 依赖
 * @param {string} options.dshHome 宿主配置根
 * @param {string} options.cwd 技能目录按哪个工作区算
 * @param {{ snapshot: Function, get: Function } | undefined} options.service 宿主技能注册表
 * @returns {object} 管理方法集合
 */
export function createSkillsManager({ dshHome, cwd, service }) {
  if (!dshHome) throw new Error('缺少 DSH_HOME，无法定位技能目录')
  const root = join(dshHome, 'skills')
  const trashRoot = join(dshHome, 'connectors', 'trash', 'skills')

  function insideRoot(path) {
    const rel = relative(resolve(root), resolve(path))
    return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
  }

  /** 一条注册表摘要 + 磁盘上的真实状态，合成面板要的行。 */  async function describe(summary) {
    const path = summary.path ?? null
    const exists = Boolean(path && existsSync(path))
    const managed = exists && insideRoot(path)
    let data = null
    let size = 0
    if (exists) {
      try {
        const text = await readFile(path, 'utf8')
        data = readFrontmatter(text)
        size = text.length
      } catch {
        data = null
      }
    }
    const kind = !exists ? 'virtual' : /(^|[\\/])SKILL\.md$/i.test(path) ? 'bundle' : 'file'
    const disabledModel = data ? parseFlag(data['disable-model-invocation'], false) : false
    const disabledUser = data ? parseFlag(data['user-invocable'], true) === false : false
    const modelInvocable = data ? !disabledModel : summary.invocation.modelInvocable
    const userInvocable = data ? !disabledUser : summary.invocation.userInvocable
    const reason = managed ? null
      : summary.provider === 'harness-owner' ? '由 continual-harness 发布并固化为不可变版本，面板只读'
      : !exists ? '由插件在运行时注册，没有可写的 SKILL.md'
      : '不在我的技能目录（DSH_HOME/skills）里，面板只读'
    return {
      name: summary.name,
      description: data?.description || summary.description,
      whenToUse: data?.whenToUse ?? summary.whenToUse,
      source: summary.source,
      provider: summary.provider,
      path,
      kind,
      size,
      modelInvocable,
      userInvocable,
      editable: managed,
      reason,
      relativePath: managed ? slash(relative(root, path)) : null,
    }
  }

  async function list() {
    let snapshot = { skills: [], complete: false }
    if (service && typeof service.snapshot === 'function') {
      try {
        snapshot = await service.snapshot({ cwd })
      } catch (error) {
        throw new SkillsError('registry_failed', 503, `技能注册表暂时读不到：${error?.message ?? error}`)
      }
    }
    const skills = await Promise.all((snapshot.skills ?? []).map(describe))
    skills.sort((a, b) => a.name.localeCompare(b.name))
    return { ok: true, root, cwd, registry: Boolean(service), complete: snapshot.complete, skills }
  }

  async function find(name) {
    if (typeof name !== 'string' || !NAME_PATTERN.test(name)) {
      throw new SkillsError('invalid_name', 400, '技能名必须是 kebab-case（小写字母、数字、连字符）')
    }
    const { skills } = await list()
    const item = skills.find((skill) => skill.name === name)
    if (!item) throw new SkillsError('not_found', 404, `当前工作区没有名为 ${name} 的技能`)
    return item
  }

  function writablePath(item) {
    if (!item.editable || !item.path) {
      throw new SkillsError('read_only', 409, item.reason ?? '这个技能不能在面板里改')
    }
    return item.path
  }

  async function atomicWrite(path, text) {
    const temp = `${path}.${process.pid}.${Date.now()}.tmp`
    try {
      await writeFile(temp, text, 'utf8')
      await rename(temp, path)
    } catch (error) {
      await rm(temp, { force: true })
      throw error
    }
  }

  async function toggle({ name, surface, enabled }) {
    if (surface !== 'model' && surface !== 'user') throw new SkillsError('invalid_surface', 400, 'surface 只能是 model 或 user')
    if (typeof enabled !== 'boolean') throw new SkillsError('invalid_value', 400, 'enabled 必须是布尔值')
    const item = await find(name)
    const path = writablePath(item)
    const text = await readFile(path, 'utf8')
    if (!splitFrontmatter(text)) throw new SkillsError('invalid_frontmatter', 422, 'SKILL.md 没有合法的 YAML frontmatter，先修好再启停')
    const next = surface === 'model'
      ? writeFrontmatter(text, 'disable-model-invocation', enabled ? undefined : 'true')
      : writeFrontmatter(text, 'user-invocable', enabled ? undefined : 'false')
    await atomicWrite(path, next)
    return { ok: true, skill: await describe({ ...item, path, invocation: { modelInvocable: item.modelInvocable, userInvocable: item.userInvocable } }) }
  }

  async function read({ name }) {
    const item = await find(name)
    if (!item.path) throw new SkillsError('no_content', 409, item.reason ?? '这个技能没有可读的文件')
    const content = await readFile(item.path, 'utf8')
    return { ok: true, name: item.name, path: item.path, editable: item.editable, content }
  }

  async function write({ name, content }) {
    if (typeof content !== 'string') throw new SkillsError('invalid_content', 400, 'content 必须是字符串')
    if (Buffer.byteLength(content, 'utf8') > MAX_FILE_BYTES) throw new SkillsError('content_too_large', 413, '技能文件超过 256 KiB')
    const item = await find(name)
    const path = writablePath(item)
    const data = readFrontmatter(content)
    if (!data) throw new SkillsError('invalid_frontmatter', 422, '保存的内容必须有合法的 YAML frontmatter')
    if (data.name !== name) throw new SkillsError('name_mismatch', 422, `frontmatter 的 name 必须还是 ${name}`)
    if (!data.description) throw new SkillsError('description_required', 422, 'frontmatter 的 description 不能为空')
    await atomicWrite(path, content)
    return { ok: true, skill: await describe({ ...item, path, invocation: { modelInvocable: true, userInvocable: true } }) }
  }

  async function create({ name, description, body }) {
    if (typeof name !== 'string' || !NAME_PATTERN.test(name)) {
      throw new SkillsError('invalid_name', 400, '技能名必须是 kebab-case（小写字母、数字、连字符）')
    }
    if (typeof description !== 'string' || description.trim() === '') throw new SkillsError('description_required', 400, '请写一句技能描述')
    const cleanDescription = description.replace(/\s+/g, ' ').trim()
    if (cleanDescription.length > MAX_DESCRIPTION) throw new SkillsError('description_too_long', 400, '描述最多 500 字')
    const text = typeof body === 'string' ? body : ''
    const target = join(root, name)
    if (existsSync(target) || existsSync(join(root, `${name}.md`))) {
      throw new SkillsError('already_exists', 409, `我的技能目录里已经有 ${name}`)
    }
    if (Buffer.byteLength(text, 'utf8') > MAX_FILE_BYTES) throw new SkillsError('content_too_large', 413, '技能正文超过 256 KiB')
    await mkdir(target, { recursive: true })
    const path = join(target, 'SKILL.md')
    const content = `---\nname: ${name}\ndescription: ${yamlScalar(cleanDescription)}\n---\n\n${text.trim() === '' ? `# ${name}\n` : text.trimEnd()}\n`
    await atomicWrite(path, content)
    return { ok: true, skill: await describe({
      name,
      description: cleanDescription,
      source: 'user-dsh',
      provider: 'filesystem',
      path,
      invocation: { modelInvocable: true, userInvocable: true },
    }) }
  }

  async function remove({ name }) {
    const item = await find(name)
    writablePath(item)
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const id = `${stamp}-${name}`
    const dir = join(trashRoot, id)
    await mkdir(dir, { recursive: true })
    const bundleDir = join(root, name)
    const flatFile = join(root, `${name}.md`)
    let kind = 'file'
    let payload
    if (existsSync(bundleDir)) {
      kind = 'bundle'
      payload = join(dir, 'payload')
      await rename(bundleDir, payload)
    } else if (existsSync(flatFile)) {
      payload = join(dir, 'payload.md')
      await rename(flatFile, payload)
    } else {
      throw new SkillsError('not_found', 404, `我的技能目录里找不到 ${name} 的文件`)
    }
    await writeFile(join(dir, 'manifest.json'), JSON.stringify({
      name,
      kind,
      original: item.path,
      removedAt: new Date().toISOString(),
      payload: slash(relative(dir, payload)),
    }, null, 2), 'utf8')
    return { ok: true, name, trash: id, path: payload }
  }

  async function copy({ name, as }) {
    const source = await find(name)
    if (!source.path) throw new SkillsError('no_content', 409, source.reason ?? '这个技能没有可复制的文件')
    const targetName = typeof as === 'string' && as.trim() !== '' ? as.trim() : name
    if (!NAME_PATTERN.test(targetName)) throw new SkillsError('invalid_name', 400, '目标技能名必须是 kebab-case')
    const target = join(root, targetName)
    const flatTarget = join(root, `${targetName}.md`)
    if (existsSync(target) || existsSync(flatTarget)) throw new SkillsError('already_exists', 409, `我的技能目录里已经有 ${targetName}`)
    const targetFile = join(target, 'SKILL.md')
    if (/(^|[\\/])SKILL\.md$/i.test(source.path)) {
      await cp(dirname(source.path), target, { recursive: true })
      if (targetName !== source.name) {
        const text = await readFile(targetFile, 'utf8')
        const next = writeFrontmatter(text, 'name', targetName)
        if (next !== null) await atomicWrite(targetFile, next)
      }
    } else {
      await mkdir(target, { recursive: true })
      const text = await readFile(source.path, 'utf8')
      const next = writeFrontmatter(text, 'name', targetName) ?? text
      await atomicWrite(targetFile, next)
    }
    return { ok: true, skill: await describe({
      name: targetName,
      description: source.description,
      source: 'user-dsh',
      provider: 'filesystem',
      path: targetFile,
      invocation: { modelInvocable: true, userInvocable: true },
    }) }
  }

  return { root, list, toggle, read, write, create, remove, copy, find }
}

/**
 * 把技能管理方法接到 HTTP 上（不负责鉴权，鉴权由调用方的网关先做）。
 * @param {ReturnType<typeof createSkillsManager>} manager 技能管理器
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, url: URL) => Promise<void>} 处理函数
 */
export function createSkillsHandler(manager) {
  return async function handle(req, res, url) {
    try {
      const op = url.pathname.slice(PREFIX.length) || '/'
      if (req.method === 'GET' && op === '/') return send(res, 200, await manager.list())
      if (req.method === 'GET' && op === '/content') return send(res, 200, await manager.read({ name: url.searchParams.get('name') }))
      if (req.method !== 'POST' && req.method !== 'PUT') return send(res, 404, { ok: false, code: 'not_found', message: '未知操作' })
      const body = await readJsonBody(req, MAX_FILE_BYTES)
      if (req.method === 'POST' && op === '/toggle') return send(res, 200, await manager.toggle(body))
      if (req.method === 'PUT' && op === '/content') return send(res, 200, await manager.write(body))
      if (req.method === 'POST' && op === '/create') return send(res, 200, await manager.create(body))
      if (req.method === 'POST' && op === '/delete') return send(res, 200, await manager.remove(body))
      if (req.method === 'POST' && op === '/copy') return send(res, 200, await manager.copy(body))
      return send(res, 404, { ok: false, code: 'not_found', message: '未知操作' })
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 400
      return send(res, status, { ok: false, code: error?.code ?? 'bad_request', message: error?.message ?? String(error) })
    }
  }
}

export { PREFIX as SKILLS_PREFIX }
