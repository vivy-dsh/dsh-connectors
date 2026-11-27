// 搬运自 dsh-plugin-tool-management v0.23.0 的 lib/hub.js —— 只保留 MCP 域用到的路径函数
// （原 hub 还管记忆真源、场景布局迁移、回收站根；那部分不在移植范围内）。
//
// 唯一刻意的差异：hub 根从 `$DSH_HOME/tool-management/` 改为 `$DSH_HOME/connectors/mcp/`，
// 与本插件的技能回收站（`$DSH_HOME/connectors/trash/`）归在一起，不与别的插件共用目录。
import { join, resolve } from 'node:path'

let configuredHome = null

/** 由插件 apply() 在启动时注入 DSH_HOME（本仓是 `<repo>/.artifacts/dsh-home`）。 */
export function setHubHome(home) {
  configuredHome = resolve(String(home))
}

function dshHome() {
  if (configuredHome !== null) return configuredHome
  const fromEnv = process.env.DSH_HOME
  if (!fromEnv) throw new Error('MCP hub home is not configured: call setHubHome(dshHome) before using the engine')
  return resolve(fromEnv)
}

/** hub 根（相对 DSH_HOME）。 */
export const HUB_DIR = join('connectors', 'mcp')

/** hub 根绝对路径。 */
export function hubRoot() {
  return join(dshHome(), HUB_DIR)
}

/** hub 下的子路径绝对路径。 */
export function hubPath(...segments) {
  return join(hubRoot(), ...segments)
}

/** patch 备份目录。 */
export function hubBackupDir() {
  return hubPath('backups')
}
