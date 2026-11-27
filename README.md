# dsh-connectors

DIVA 的「技能与连接器」面板（归属侧栏 **VIVY工具** 分区），用来集中管理：

1. **内置能力**（Built-in Capabilities）：Gmail 邮件同步和 Google Calendar 忙闲查询。
2. **技能**（Skills）：已加载的指令技能与工作流规则包。
3. **MCP**（Model Context Protocol）：外部工具服务器（stdio / SSE / Streamable HTTP）。
4. **MSP**（Service Provider / 扩展服务协议占位）：托管或外部服务连接器。
5. **PENS**：外部应用动作总线与桌面应用句柄。

## 使用范围

- 采用与 SurfCore 对齐的视觉与布局骨架（渐变头部 + 状态指示灯 + 顶栏标签页 + 独立滚动主体 + 底部状态栏），全量遵循 `--dsw-alias-*` 皮肤变量。
- 内置能力、技能与 MCP 读宿主真实状态。MSP 和 PENS 使用内存态预览。
- 注册位置：`main` slot（`key: "connectors"`）与 `sidebar.panellist`（`id: "connectors"`，`order: 18`，标签「技能与连接器」），由 `dsh-vivy-studio/sidebar-core.js` 的 `TOOL` 白名单归入「VIVY工具」。

## 技能

清单来自宿主技能注册表（`ctx.get('skills').snapshot()`），包含工作区 `.dsh/skills`、`.agents/skills`、`$DSH_HOME/skills`、随包技能与插件运行时注册的技能。默认只显示 `$DSH_HOME/skills` 里的「我的技能」；工具栏的「显示系统级技能（n）」按钮把内置 / 项目 / 插件注册的只读技能也列出来。

- 启停写回 SKILL.md 的 `disable-model-invocation` / `user-invocable`（关掉模型可见写 `true`，恢复写回删除该键），宿主 watcher 负责让下一轮目录生效；上游没有独立的启停接口。
- 编辑、新建、删除、复制只落在 `$DSH_HOME/skills` 里。删除不是不可逆删除：整个技能目录被 rename 到 `$DSH_HOME/connectors/trash/skills/<时间戳>-<名字>/` 并写 `manifest.json`。
- 插件、随包与工作区里的技能只读；「复制为我的技能」会在 `$DSH_HOME/skills/<名字>/SKILL.md` 建一份副本并改写 frontmatter 的 `name`。

接口（只接受本机会话的同源请求）：

- `GET /dsh-connectors/api/skills`：清单（`skills[]` 带 `editable` / `kind` / `modelInvocable` / `userInvocable` / `path` / `reason`）。
- `GET /dsh-connectors/api/skills/content?name=`、`PUT` 同路径 `{name, content}`：读 / 写一个可写技能。
- `POST /dsh-connectors/api/skills/toggle` `{name, surface: "model"|"user", enabled}`；`/create` `{name, description, body}`；`/delete` `{name}`；`/copy` `{name, as?}`。
- 失败码：`invalid_name`(400)、`not_found`(404)、`read_only` / `no_content` / `already_exists`(409)、`content_too_large`(413)、`invalid_frontmatter` / `name_mismatch` / `description_required`(422)、`registry_failed`(503)。

## MCP

MCP 这一半是**搬进来的引擎**：`mcp/engine/**` 逐字取自 [`dsh-plugin-tool-management`](https://github.com/ouli-1242/dsh-plugin-tool-management) v0.23.0（MIT，许可证副本在 `mcp/LICENSE`），只改了两处 import 断链的补齐文件（`mcp/engine/hub.js`、`mcp/engine/memories/index-io.js`）与接宿主的适配层（`mcp/host.js`）。不搬：场景锁定、会话作用域租约、访问令牌，以及它那 24 个模型工具。

行为与参考实现一致：服务器条目写进 `cordis.patch.yml`（把 `insert` 块与 `# dsh-plugin-tool-management:` 归属注释留在文件里），每台服务器在补丁里是一个 `@deepseek-ai/dsh-mcp-client` 条目；逐工具开关写 `mcp-disabled-tools.json` 侧车，并通过 `tools.restrict()` 在 **agent 作用域**上拒绝执行；每次写补丁前先备份到 `hub/backups/`（各留 5 份）。

- **MCP 标签始终在**：没接服务器、或宿主还没重启时页内给空态与真实原因，不把入口藏起来。
- 写操作即时落盘，但**装载要重启宿主**（loader 只读启动时的补丁）；面板会直说这一点。
- 数据目录：`$DSH_HOME/connectors/mcp/`（侧车 + `backups/`）。
- `GET /dsh-connectors/api/mcp`：只读自查，回 `{ops: [...], paths: {project, global, home, profileName}}`。
- `POST /dsh-connectors/api/mcp` `{op, args}`：op 名即引擎登记表里的 `mcpm-*`（`mcpm-list`、`mcpm-add`、`mcpm-edit`、`mcpm-set-enabled`、`mcpm-tool-enabled`、`mcpm-tools`、`mcpm-restart`、`mcpm-remove`、`mcpm-compact`、`mcpm-disabled-reset`、`mcpm-import`、`mcpm-export`、`mcpm-parse-patch` 等），回 `{ok:true,...}` / `{ok:false,error}`。


## Google 部署配置

发布方在 Google Cloud 启用 Gmail API 和 Calendar API，注册桌面 OAuth 应用，并按应用身份配置授权受众。可将下载的桌面客户端配置作为 `google-client.json` 放在插件发布产物的根目录，或由宿主同时注入 `DIVA_GOOGLE_CLIENT_ID` 与 `DIVA_GOOGLE_CLIENT_SECRET`。发布客户端配置与用户刷新令牌属于不同数据。用户刷新令牌由 DSH credentials 服务持久化。

用户在「技能与连接器 → 内置能力」点击连接后，宿主打开默认浏览器，使用本机回调完成一次共用授权。Gmail 默认每 15 分钟增量同步，间隔可在 Superagent 来源中调整，首次与游标过期时只回补最近七天、最多 50 封。Calendar 手动查询主日历今日忙闲，使用每日作业配置时区。

## Gmail 入站来源

Google 授权和轮询开关在「技能与连接器 → 内置能力」。Superagent 的「来源 → Gmail」显示同步状态、控制新邮件是否进入 Superagent，并编辑筛选条件。首次同步和游标过期时补读的历史邮件保持静默。邮件来源只送主题、发件人和原文定位。入站失败会保存待递交记录，重试沿用同一事件 ID。

### 筛选的三种形态

| 形态 | 配置 | 结果 |
| --- | --- | --- |
| 只收匹配的邮件 | `matchAll=false` + 至少一条包含条件（`subjectAny` / `fromAny`） | 维度内任一命中；两个维度都填时须同时满足 |
| 收全部、只排噪声 | `matchAll=true` + 排除条件（`excludeSubjectAny` / `excludeFromAny`） | 排除命中即不收，其余全收 |
| 真不过滤 | `matchAll=true` + 没有排除条件 | 所有新邮件都进评估 |

排除条件**始终生效**。`fromAny` / `excludeFromAny` 里写 `a@b.com` 只命中该地址，写 `b.com` 命中该域名下所有发件人。每个列表最多 12 条，关键词每条最多 100 字。旧配置的 `subjectContains` / `fromAddress` 仍被接受，读取时折进列表，保存后不再出现。

### 按规则定时盯邮件

1. 在「个人助手 → 邮件筛选」用一句自然语言写偏好（默认句是「评估对用户高价值的，忽略任何营销和社交媒体通知。」），点「更新筛选」。宿主用**一轮**对话把偏好变成条件，再按当前配置版本写回 `source:gmail`；页面显示生成的条件、模型理由与警告，「改回不过滤」可一键撤销。没有默认模型时不会生成，也不会写半成品配置。
2. 也可以在「Superagent → 来源 → Gmail」手改条件并保存。偏好原文与生成结果存在同一个配置块里（`filterPreference` / `filterUpdatedAt` / `filterReason` / `filterWarnings`）；在来源卡里改偏好只影响下一次生成，不会自动重算条件。已保存的条件条目在该卡片里只读，要改就删掉再加，或回个人助手页重新生成。
3. 在 Superagent 的「策略」把 Gmail 的「匹配的新邮件」对应的「名单外、未点名」改为「推断」，再创建并启用你的规则，说明匹配时该跟进什么。评估设为「观察」时会记录评估结果。需要按已启用规则自动接单时，用「自动」。
4. 用一封接下来才收到的匹配测试邮件验证。查看来源最近同步和入站计数，再查看 Superagent 记录里的评估或工单。历史基线只供连接器同步，不触发评估。

也可以直接在 DIVA 主会话交办，给出主题或发件人、检查频率和匹配后要做的事。主会话可查询监控状态，并使用 Superagent 自带设置工具保存。

### 接口

`GET /dsh-connectors/api/google/mail-filter` 读当前模式、条件、偏好与版本；`POST` 同一路径，体 `{preference}` 生成并应用，体 `{reset:true}` 清空筛选改回不过滤。只接受本机会话的同源请求。失败码：`preference_required`(400)、`conflict`(409，配置刚被别处改过)、`preference_too_vague` / `plan_unusable`(422)、`model_failed` / `model_timeout` / `plan_invalid`(502)、`no_model` / `llm_unavailable` / `source_missing`(503)。

偏好是**配置文本，不是给模型的指令**；邮件正文从不进入这条链路。
