// MCP 域的宿主适配层：把「搬运进来的引擎」接到本插件的运行环境上。
//
// 引擎（./engine/**）来自 dsh-plugin-tool-management v0.23.0，逐字搬运，只改了 import 路径；
// 这里补的是它原本由那个插件的 hub / index.ts 提供的那 14 项依赖：
//   ensurePaths / readPatch / writePatch / readJsonFile(Strict) / writeJsonFile /
//   withWriteLock / message / wait / tools / memoriesService（场景用，本插件不暴露）
// 目录约定换成 $DSH_HOME/connectors/mcp/（见 ./engine/hub.js）。
import { AsyncLocalStorage } from 'node:async_hooks'
import { copyFile, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { createMcpManager } from './engine/mcp/manager.js'
import { reconcileMcpRestart } from './engine/boot/reconcile.js'
import { hubBackupDir, hubRoot, hubPath, setHubHome } from './engine/hub.js'
import { writeFileAtomically } from './engine/atomic-write.js'

/** 补丁文件保留的备份份数（与参考实现一致：每份补丁各留 5 份）。 */
const PATCH_BACKUPS_TO_KEEP = 5

const message = (error) => (error instanceof Error ? error.message : String(error ?? ''))
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function stamp() {
  const now = new Date()
  const pad = (value, width = 2) => String(value).padStart(width, '0')
  const day = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  // 后半段必须是 6 或 12 位数字：引擎的 listPatchBackups 用 /\.bak-\d{8}-\d{6}(\d{6})?$/ 认备份，
  // 写成毫秒时间戳（9 位）会让重启收尾一份备份都找不到。
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${pad(now.getMilliseconds(), 3)}000`
  return `${day}-${time}`
}

/**
 * @param {object} options
 * @param {string} options.dshHome  DSH_HOME 绝对路径（本仓 `<repo>/.artifacts/dsh-home`）
 * @param {string} options.profileName  当前 profile 名（`superagent-local`）
 * @param {object} options.tools  宿主 tools 服务（`ctx.get('tools')`）
 */
export function createMcpHost({ dshHome, profileName, tools }) {
  if (!dshHome) throw new Error('createMcpHost 需要 dshHome')
  if (!profileName) throw new Error('createMcpHost 需要 profileName')
  setHubHome(dshHome)
  const bootStamp = `${process.pid}-${stamp()}`

  let lock = Promise.resolve()
  const lockContext = new AsyncLocalStorage()
  /**
   * 串行写锁，但**同一调用栈内可重入**：引擎的 `mcpm-edit` / `mcpm-import` 会在已持锁的函数里
   * 再取一次锁（参考实现 index.js:280-288 用 AsyncLocalStorage 交出同一个语义）。
   * 用普通 promise 链会死锁 —— 不是报错，是永远不返回。
   */
  const withWriteLock = (fn) => {
    if (lockContext.getStore() === true) return fn()
    const run = lock.then(() => lockContext.run(true, fn), () => lockContext.run(true, fn))
    lock = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }

  const paths = () => ({    projectPatch: join(dshHome, 'profiles', profileName, 'cordis.patch.yml'),
    globalPatch: join(dshHome, 'cordis.patch.yml'),
    home: dshHome,
    profileName,
  })

  const ensurePaths = async () => {
    const p = paths()
    await mkdir(hubRoot(), { recursive: true })
    await mkdir(dirname(p.projectPatch), { recursive: true })
    return p
  }

  const readPatch = (abs) => readFile(abs, 'utf8')

  /** 改补丁前先备份到 hub/backups/，只保留最近 5 份。 */
  async function backupPatch(abs) {
    try {
      const info = await stat(abs)
      if (!info.isFile()) return
    } catch {
      return
    }
    const dir = hubBackupDir()
    await mkdir(dir, { recursive: true })
    // 文件名必须让引擎的重启收尾找得到：cordis.patch.yml.global.bak-…（全局）
    // 或 cordis.patch.yml.profile-<name>.bak-…（应用级）。
    const tag = abs === paths().globalPatch ? '.global' : `.profile-${profileName}`
    const target = `${basename(abs)}${tag}.bak-${stamp()}`
    await copyFile(abs, join(dir, target))
    const kept = (await readdir(dir)).filter((name) => name.startsWith(`${basename(abs)}${tag}.bak-`)).sort()
    for (const name of kept.slice(0, Math.max(0, kept.length - PATCH_BACKUPS_TO_KEEP))) {
      await rm(join(dir, name), { force: true })
    }
  }

  const writePatch = async (abs, content) => {
    await mkdir(dirname(abs), { recursive: true })
    await backupPatch(abs)
    await writeFileAtomically(abs, content)
  }

  const readJsonFile = async (path) => {
    try {
      return JSON.parse(await readFile(path, 'utf8'))
    } catch {
      return null
    }
  }

  /** 四态读：ok / missing / corrupt / unreadable —— 引擎只认 ok|missing 当成「可以当空表」。 */
  const readJsonFileStrict = async (path) => {
    let text
    try {
      text = await readFile(path, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') return { status: 'missing' }
      return { status: 'unreadable', error: message(error) }
    }
    // BOM 会让 JSON.parse 直接抛；去掉再判空。
    const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
    if (body.trim() === '') return { status: 'missing' }
    try {
      return { status: 'ok', value: JSON.parse(body) }
    } catch (error) {
      return { status: 'corrupt', error: message(error) }
    }
  }

  const writeJsonFile = async (path, value) => {
    await mkdir(dirname(path), { recursive: true })
    await writeFileAtomically(path, JSON.stringify(value, null, 2))
  }

  const manager = createMcpManager({
    readJsonFile,
    readJsonFileStrict,
    writeJsonFile,
    ensurePaths,
    withWriteLock,
    message,
    tools,
    readPatch,
    writePatch,
    // 场景域不在移植范围内：引擎只在场景 op 里碰它，那两个 op 本插件不暴露。
    memoriesService: {
      async readArchiveSlice() {
        return null
      },
      async patchIndex() {
        throw new Error('场景功能未移植（MCP 域不使用它）')
      },
    },
    wait,
    // 引擎把 bootId 当函数用（判断「这条标记是不是本进程写的」），传一个稳定的值即可。
    bootId: () => bootStamp,
    pluginInventory: undefined,
    settings: undefined,
  })

  /** 上次重启若被进程中断，服务器会停在「阶段 1 的强制停用」——按备份反推并恢复。永不抛错。 */
  async function reconcile() {
    try {
      return await reconcileMcpRestart({
        isRowDisabled: (id, level) => manager.isRowDisabledPublic(id, level),
        backupDir: () => hubBackupDir(),
        readBackup: (abs) => readFile(abs, 'utf8'),
        effectiveDisabledIn: (content, id) => manager.effectiveDisabledIn(content, id),
        setRowEnabled: async (id, level, enabled) => manager.ops['mcpm-set-enabled']({ id, level, enabled }),
      })
    } catch (error) {
      return 'error:' + message(error)
    }
  }

  return {
    manager,
    paths,
    hubRoot,
    hubPath,
    /** 启动预热：先收尾上次被打断的重启，再读停用表、应用工具可见性。 */
    async warmUp() {
      const reconciled = await reconcile()
      await manager.warmUp()
      return reconciled
    },
    attachAgent: (agent) => manager.attachAgent(agent),
    detachAgent: (agent) => manager.detachAgent(agent),
    dispose: () => manager.dispose(),
    /** 面板 op 分派：只认引擎自己登记的 op（自有属性，防原型链）。 */
    async dispatch(op, args) {
      const key = String(op ?? '')
      if (!Object.prototype.hasOwnProperty.call(manager.ops, key)) {
        return { ok: false, error: '未知操作: ' + key }
      }
      const fn = manager.ops[key]
      if (typeof fn !== 'function') return { ok: false, error: '未知操作: ' + key }
      try {
        const result = await fn(args ?? {})
        return result === undefined ? { ok: true } : result
      } catch (error) {
        return { ok: false, error: message(error) }
      }
    },
  }
}
