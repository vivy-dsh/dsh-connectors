// 从 dsh-plugin-tool-management v0.23.0 搬运的两个函数：
//   * lib/skills/core-util.js  → renameWithRetry（Windows 上杀软/索引器短暂占用时的重试）
//   * lib/memories/index-io.js → writeFileAtomically / writeFileAtomicBinary
//
// 只搬这两个函数，其余依赖（paths.js / skills/core.js / 索引归一化）不随行：
// 移植范围只有 MCP 域，用不到那个插件的记忆索引与技能核心。
import { randomUUID } from 'node:crypto'
import { rename, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

/** 可以重试的改名错误码 —— Windows 上杀毒 / 索引服务短暂占用文件就会报这三个。 */
export const TRANSIENT_RENAME_CODES = new Set(['EACCES', 'EBUSY', 'EPERM'])

export async function renameWithRetry(source, destination, options = {}) {
  const doRename = typeof options.rename === 'function' ? options.rename : rename
  const maxAttempts = Number.isInteger(options.maxAttempts) && options.maxAttempts > 0 ? options.maxAttempts : 6
  const delayMs = Number.isFinite(options.delayMs) && options.delayMs >= 0 ? options.delayMs : 40
  for (let attempt = 1; ; attempt++) {
    try {
      return await doRename(source, destination)
    } catch (error) {
      if (!TRANSIENT_RENAME_CODES.has(error && error.code) || attempt >= maxAttempts) throw error
      await new Promise((resolvePromise) => setTimeout(resolvePromise, delayMs * attempt))
    }
  }
}

/** 同目录临时文件 + rename 原子写。 */
export async function writeFileAtomically(path, content, options = {}) {
  const temp = join(dirname(path), `.${basename(path)}.dsh-connectors-${randomUUID()}.tmp`)
  try {
    if (options.mode === undefined) await writeFile(temp, content, 'utf8')
    else await writeFile(temp, content, { encoding: 'utf8', mode: options.mode })
    await renameWithRetry(temp, path)
  } catch (error) {
    await rm(temp, { force: true }).catch(() => undefined)
    throw error
  }
}

/** 二进制版原子写。 */
export async function writeFileAtomicBinary(path, data, options = {}) {
  const temp = join(dirname(path), `.${basename(path)}.dsh-connectors-${randomUUID()}.tmp`)
  try {
    if (options.mode === undefined) await writeFile(temp, data)
    else await writeFile(temp, data, { mode: options.mode })
    await renameWithRetry(temp, path)
  } catch (error) {
    await rm(temp, { force: true }).catch(() => undefined)
    throw error
  }
}
