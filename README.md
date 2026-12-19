# dsh-connectors

DIVA 的「技能与连接器」面板（归属侧栏 **VIVY工具** 分区），集中查看和管理：

1. **MSP核心**：MSP 接入了哪些节点、它们映射出了哪些外部能力，以及 MSP 当前状态。
2. **技能**（Skills）：宿主技能注册表里的技能，含 continual-harness 自主进化发布的只读技能。
3. **MCP**（Model Context Protocol）：DIVA 自己接入的外部工具服务器（stdio / SSE / Streamable HTTP）。
4. **MSP 网络**：原独立 MSP 页全量并入的网络控制台（节点/工具关系、启停、信号路由、通知、A2A 待处理、调用与发现目录）。
5. **PENS**：外部应用动作总线与桌面应用句柄（当前占位）。

> 2026-12-18：Gmail 连接器、Google Calendar 与 Google 授权已从 diva-dsh 正式退役；「内置能力」版块、Gmail 来源、Gmail 工具、邮件筛选接口与每日简报里的 Google 数据源一并移除。本插件不再包含任何 `google*` / `gmail*` 模块。

## 使用范围

- 采用与 SurfCore 对齐的视觉与布局骨架（渐变头部 + 状态指示灯 + 顶栏标签页 + 独立滚动主体 + 底部状态栏），全量遵循 `--dsw-alias-*` 皮肤变量。
- MSP核心、MSP 网络、技能与 MCP 读宿主真实状态。PENS 仍是内存态占位。
- 注册位置：`main` slot（`key: "connectors"`）与 `sidebar.panellist`（`id: "connectors"`，`order: 18`，标签「技能与连接器」），由 `dsh-vivy-studio/sidebar-core.js` 的 `TOOL` 白名单归入「VIVY工具」。
- **独立 MSP 页已不在左栏**：dsh-msp 的宿主半边（MSP 工具、`/msp/*` 路由、通知）继续加载；`scripts/prepare-msp-host.mjs`（`npm run prepare:msp-host`）会从 profile 里已安装的 dsh-msp manifest 摘掉 `dsh.client`，让客户端模块扫描不再加载它的独立面板。升级/重装 dsh-msp 后重跑本脚本；`npm run setup` 也会运行它。宿主重启一次后生效。

## MSP核心 与 MSP 网络

- **MSP核心** 读 dsh-msp 的 `/msp/state`（约 3 秒轮询），两块：
  - **MSP 接入了什么**：节点、工具（DSH 工具名与原 msp 名）、A2A 技能与 agent、发现目录里未连上的声明；
  - **MSP 当前状态**：本机节点、发现目录、运行时长、节点策略、待处理输入、长任务、信号路由、通知开关、最近调用与注册错误。
- **MSP 网络** 是原独立 MSP 页的搬入：节点/工具关系图、权限与工具（节点启停）、信号路由（整份保存）、通知开关、A2A 待处理应答、最近调用与发现目录。它直接调用 dsh-msp 宿主的 `/msp/node`、`/msp/signals`、`/msp/notify`、`/msp/a2a/answer`；读不到 `/msp/state` 时给真实错误与重试，不用空态冒充。
- 如果宿主里没有加载 dsh-msp，或宿主尚未重启，MSP核心与 MSP 网络会显示「读取 MSP 状态失败」并提供重试。

## 技能

清单来自宿主技能注册表（`ctx.get('skills').snapshot()`），包含工作区 `.dsh/skills`、`.agents/skills`、`$DSH_HOME/skills`、随包技能与插件运行时注册的技能。默认显示「我的技能」（`$DSH_HOME/skills`，可改）与「自主进化技能」（`provider: "harness-owner"`，由 continual-harness 精炼并发布，只读）；工具栏的「显示系统级技能（n）」按钮把内置 / 项目 / 插件注册的只读技能也列出来。

- 启停写回 SKILL.md 的 `disable-model-invocation` / `user-invocable`（关掉模型可见写 `true`，恢复写回删除该键），宿主 watcher 负责让下一轮目录生效；上游没有独立的启停接口。
- 编辑、新建、删除、复制只落在 `$DSH_HOME/skills` 里。删除不是不可逆删除：整个技能目录被 rename 到 `$DSH_HOME/connectors/trash/skills/<时间戳>-<名字>/` 并写 `manifest.json`。
- 插件、随包、工作区与自主进化发布的技能只读；「复制为我的技能」会在 `$DSH_HOME/skills/<名字>/SKILL.md` 建一份副本并改写 frontmatter 的 `name`。

接口（只接受本机会话的同源请求）：

- `GET /dsh-connectors/api/skills`：清单（`skills[]` 带 `editable` / `kind` / `modelInvocable` / `userInvocable` / `provider` / `path` / `reason`）。
- `GET /dsh-connectors/api/skills/content?name=`、`PUT` 同路径 `{name, content}`：读 / 写一个可写技能。
- `POST /dsh-connectors/api/skills/toggle` `{name, surface: "model"|"user", enabled}`；`/create` `{name, description, body}`；`/delete` `{name}`；`/copy` `{name, as?}`。
- 失败码：`invalid_name`(400)、`not_found`(404)、`read_only` / `no_content` / `already_exists`(409)、`content_too_large`(413)、`invalid_frontmatter` / `name_mismatch` / `description_required`(422)、`registry_failed`(503)。

## MCP

MCP 这一半是**搬进来的引擎**：`mcp/engine/**` 逐字取自 [`dsh-plugin-tool-management`](https://github.com/ouli-1242/dsh-plugin-tool-management) v0.23.0（MIT，许可证副本在 `mcp/LICENSE`），只改了两处 import 断链的补齐文件（`mcp/engine/hub.js`、`mcp/engine/memories/index-io.js`）与接宿主的适配层（`mcp/host.js`）。不搬：场景锁定、会话作用域租约、访问令牌，以及它那 24 个模型工具。

这一页只列 DIVA 自己接入的 MCP 服务器，不含 MSP 节点映射的外部能力。行为与参考实现一致：服务器条目写进 `cordis.patch.yml`（把 `insert` 块与 `# dsh-plugin-tool-management:` 归属注释留在文件里），每台服务器在补丁里是一个 `@deepseek-ai/dsh-mcp-client` 条目；逐工具开关写 `mcp-disabled-tools.json` 侧车，并通过 `tools.restrict()` 在 **agent 作用域**上拒绝执行；每次写补丁前先备份到 `hub/backups/`（各留 5 份）。

- **MCP 标签始终在**：没接服务器、或宿主还没重启时页内给空态与真实原因，不把入口藏起来。
- 写操作即时落盘，但**装载要重启宿主**（loader 只读启动时的补丁）；面板会直说这一点。
- 数据目录：`$DSH_HOME/connectors/mcp/`（侧车 + `backups/`）。
- `GET /dsh-connectors/api/mcp`：只读自查，回 `{ops: [...], paths: {project, global, home, profileName}}`。
- `POST /dsh-connectors/api/mcp` `{op, args}`：op 名即引擎登记表里的 `mcpm-*`（`mcpm-list`、`mcpm-add`、`mcpm-edit`、`mcpm-set-enabled`、`mcpm-tool-enabled`、`mcpm-tools`、`mcpm-restart`、`mcpm-remove`、`mcpm-compact`、`mcpm-disabled-reset`、`mcpm-import`、`mcpm-export`、`mcpm-parse-patch` 等），回 `{ok:true,...}` / `{ok:false,error}`。

## PENS

占位页：PENS-CENTER 尚未接入，套件（bundle）与能力（ability）只展示示例数据，不写任何东西。

## 已退役

- Gmail 连接器（Google OAuth、Gmail 来源与轮询、`gmail_*` 工具、邮件筛选与 `/dsh-connectors/api/google/*` 路由）。
- Google Calendar（与 Gmail 共用 Google 授权）及每日简报里的 Gmail / Calendar 数据源。
- 「内置能力」版块（由 MSP核心 取代）与旧独立 MSP 面板入口。
- `docs/google-oauth-testing.md` 只留退役说明；Gmail 专用模块与测试移入本机隔离目录。